// 1.200 : Le Grand Domaine & ses Dépendances — direction artistique Meuh unifiée.
// Onze branches d'améliorations (2 étapes + oriflamme palier 8) et dix dépendances (3 niveaux).
// Arbres style Verger & Forêt Meuh (contours francs #3a2618, houppiers pommelés à reflets HL, pins étagés, bouleaux),
// prairies vallonnées, chemins sablés bordés, placettes pavées et fontaine centrale façon Village.
import { C, E, F, FC, HL, L, O, P, R, SHADOW } from '../kit.js';

const WOOD = '#b57a45',
    WOODD = '#8b5a2b',
    HAY = '#f2c14e',
    CREAM = '#f7e3c0',
    STONE = '#c9bfae',
    STONED = '#9a8f7e',
    RED = '#c8453a',
    BLUE = '#3f6fb5',
    GREEN = '#5ea43b',
    BURGUNDY = '#7a1f34';

const win = (x, y, s = 7) =>
    R(x, y, s, s, 1.3, '#cfeaf7', 1.7) +
    F(`M${x + 1} ${y + 1} L${x + s - 1} ${y + 1} L${x + 1} ${y + s - 1}Z`, '#ffffff', 0.45) +
    L(`M${x + s / 2} ${y} V${y + s} M${x} ${y + s / 2} H${x + s}`, 1.15);
const door = (x, y, w, h, c = WOODD) =>
    R(x, y, w, h, 1.6, c, 1.9) +
    L(`M${x + w / 2} ${y + 1.5} V${y + h - 1}`, 0.9, 'rgba(58,38,24,.38)') +
    C(x + w - 3, y + h / 2, 1, '#f2c14e', 0.9);
const gable = (x0, x1, top, eave, c) =>
    P(`M${x0 - 4} ${eave} L${(x0 + x1) / 2} ${top} L${x1 + 4} ${eave}Z`, c, 2.2) +
    HL((x0 + x1) / 2 - 7, top + 6.5, 7.5, 2.1, -22, 0.42);
const planks = (x0, y0, x1, y1) =>
    [...Array(Math.floor((x1 - x0) / 6))].map((_, k) => L(`M${x0 + 6 * (k + 1)} ${y0 + 1} V${y1 - 1}`, 0.85, 'rgba(58,38,24,.42)')).join('');
const bale = (x, y) => R(x, y, 11, 8, 2, HAY, 1.6) + L(`M${x + 3} ${y} v8 M${x + 8} ${y} v8`, 0.95);
const crate = (x, y, s = 9) => R(x, y, s, s, 1.3, '#c99a5b', 1.6) + L(`M${x} ${y} L${x + s} ${y + s} M${x + s} ${y} L${x} ${y + s}`, 0.95, 'rgba(58,38,24,.58)');
const barrel = (x, y) => R(x, y, 9, 11, 3, '#a8693a', 1.7) + L(`M${x} ${y + 3.5} h9 M${x} ${y + 7.5} h9`, 1.1, '#4a5568');
const flag = (x, y, c) => L(`M${x} ${y} V${y - 14}`, 1.9) + P(`M${x} ${y - 14} l10 3 l-10 4Z`, c, 1.5);
const smoke = (x, y) => FC(x, y, 3, '#fff', 0.82) + FC(x + 3, y - 5, 3.6, '#fff', 0.72) + FC(x + 7, y - 11, 4.2, '#fff', 0.56);
const grapeBunch = (x, y, col = '#7b2d8e') =>
    FC(x - 1.5, y, 1.9, col) +
    FC(x + 1.5, y, 1.9, col) +
    FC(x, y + 2.2, 1.9, col) +
    FC(x, y + 4.2, 1.6, col) +
    FC(x - 1.2, y - 0.5, 0.65, '#fff', 0.45);

export const DOM_ART = {
    // ---------- Grange agrandie : hangar à foin → grande grange avec silo ----------
    barn: [
        () =>
            SHADOW(50, 87, 40, 3.4) +
            R(20, 50, 60, 36, 1.5, '#e4b878', 2.1) +
            P('M14 52 L50 28 L86 52Z', '#a8693a', 2.2) +
            R(20, 52, 60, 4, 0, WOODD, 1.6) +
            [27, 47, 67].map(x => R(x, 52, 6, 34, 0, WOODD, 1.6)).join('') +
            bale(30, 77) +
            bale(41, 77) +
            bale(36, 69) +
            bale(60, 77) +
            L('M63 86 V62', 1.6) +
            HL(36, 36, 8, 2.2, -22, 0.4),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            R(12, 44, 60, 42, 2, RED, 2.2) +
            planks(12, 44, 72, 86) +
            P('M7 46 L42 22 L77 46Z', '#7a3b2a', 2.2) +
            P('M16 46 L42 28 L68 46Z', '#9a4a36', 1.3) +
            door(27, 58, 30, 28, '#f7ecd8') +
            L('M27 58 L57 86 M57 58 L27 86', 2.2, RED) +
            R(27, 58, 30, 28, 1.5, 'none', 2.2) +
            C(42, 38, 4.2, '#f7ecd8', 1.7) +
            R(76, 22, 17, 64, 5, '#c7ccd1', 2.2) +
            P('M74 26 Q84.5 8 95 26Z', '#8f98a2', 2.2) +
            L('M76 38 H93 M76 52 H93 M76 66 H93', 1.2, 'rgba(58,38,24,.5)') +
            bale(14, 78) +
            HL(24, 52, 6, 2, -20, 0.35),
    ],
    // ---------- Cuisines et ateliers : cuisine d'été → grandes cuisines ----------
    kitchen: [
        () =>
            SHADOW(50, 87, 34, 3.2) +
            R(58, 22, 8, 30, 1.2, STONE, 2) +
            smoke(62, 18) +
            R(26, 54, 48, 32, 1.8, CREAM, 2.1) +
            gable(26, 74, 36, 54, '#c8693a') +
            door(34, 64, 12, 22, WOODD) +
            win(54, 62, 10) +
            R(52, 76, 14, 10, 3, '#8f8574', 1.8) +
            F('M55 80 Q59 76 63 80', '#ff9a3c'),
        () =>
            SHADOW(50, 87, 44, 3.6) +
            R(24, 10, 8, 30, 1.2, STONE, 2) +
            R(66, 10, 8, 30, 1.2, STONE, 2) +
            smoke(70, 8) +
            R(16, 38, 68, 48, 2, CREAM, 2.2) +
            R(16, 38, 68, 4, 0, '#e8d3a6', 1.5) +
            gable(16, 84, 20, 38, RED) +
            [22, 38, 56, 70].map(x => win(x, 48, 9)).join('') +
            R(40, 62, 22, 24, 11, WOODD, 2) +
            R(44, 66, 14, 20, 7, '#f2c14e', 1.2) +
            C(50, 30, 6, '#f7ecd8', 1.8) +
            L('M50 30 V26 M50 30 L53 32', 1.4) +
            R(20, 74, 10, 12, 2, '#b87333', 1.6) +
            R(72, 74, 10, 12, 2, '#b87333', 1.6),
    ],
    // ---------- Aide au champ : remise à outils → maison de Théo ----------
    field: [
        () =>
            SHADOW(50, 87, 36, 3.2) +
            R(26, 56, 44, 30, 1.5, WOOD, 2.1) +
            planks(26, 56, 70, 86) +
            P('M22 58 L48 40 L74 58Z', '#5a8c3c', 2.2) +
            door(36, 66, 14, 20, '#7a4c26') +
            L('M62 86 V64 M58 64 h8', 2) +
            L('M70 86 L78 62', 2) +
            P('M74 62 l8 2 l-2 5 l-8 -2Z', '#9aa3ad', 1.4) +
            R(14, 76, 12, 6, 2, '#c8453a', 1.5) +
            C(17, 84, 3, '#444', 1.4) +
            HL(34, 48, 7, 2, -22, 0.35),
        () =>
            SHADOW(50, 87, 42, 3.5) +
            R(56, 22, 7, 28, 1.2, STONE, 2) +
            smoke(59.5, 18) +
            R(22, 46, 52, 40, 2, '#f1d9a6', 2.2) +
            gable(22, 74, 24, 46, '#4f8f4e') +
            door(34, 60, 14, 26, '#a8693a') +
            win(54, 56, 11) +
            win(28, 52, 8) +
            R(14, 70, 12, 16, 2, '#7bbf4a', 1.8) +
            C(20, 66, 6, '#8ed05a', 1.8) +
            L('M82 86 V62', 2) +
            P('M74 66 L90 66 L82 56Z', '#e8c24a', 1.8) +
            C(82, 61, 1.5, O) +
            FC(10, 84, 2.6, '#e8364b') +
            FC(16, 85, 2.6, '#ffd23f') +
            FC(86, 85, 2.6, '#f6a5b5'),
    ],
    // ---------- Commerce : étal couvert → halle du marché ----------
    trade: [
        () =>
            SHADOW(50, 87, 32, 3.2) +
            R(24, 66, 52, 20, 2, WOOD, 2.1) +
            L('M28 66 V44 M72 66 V44', 2.6) +
            P('M20 46 L80 46 L74 34 L26 34Z', '#fff', 2.2) +
            [26, 40, 54, 68].map((x, k) => P(`M${x} 34 L${x + 7} 34 L${x + 7 + (k === 3 ? 1 : 0)} 46 L${x - 1} 46Z`, RED, 0)).join('') +
            P('M20 46 L80 46 L74 34 L26 34Z', 'none', 2.2) +
            C(34, 62, 4, '#e8364b', 1.5) +
            C(44, 62, 4, '#ffd23f', 1.5) +
            C(54, 62, 4, '#7bbf4a', 1.5) +
            C(64, 62, 4, '#ff9a3c', 1.5),
        () =>
            SHADOW(50, 87, 44, 3.6) +
            R(14, 44, 72, 42, 2, '#e9c79a', 2.2) +
            P('M10 46 L50 22 L90 46Z', BLUE, 2.2) +
            L('M18 42 L50 26 L82 42', 1.2, 'rgba(255,255,255,.4)') +
            R(24, 52, 12, 34, 6, '#5a3a22', 2) +
            R(44, 52, 12, 34, 6, '#5a3a22', 2) +
            R(64, 52, 12, 34, 6, '#5a3a22', 2) +
            P('M22 56 h16 l-2 -6 h-12Z', RED, 1.4) +
            P('M42 56 h16 l-2 -6 h-12Z', '#fff', 1.4) +
            P('M62 56 h16 l-2 -6 h-12Z', RED, 1.4) +
            C(50, 36, 6, '#fff7e0', 1.8) +
            FC(50, 36, 2.4, '#f2c14e') +
            crate(12, 78, 8) +
            crate(80, 78, 8),
    ],
    // ---------- Annexes des métiers : appentis → ailes des métiers ----------
    annex: [
        () =>
            SHADOW(50, 87, 36, 3.2) +
            P('M30 86 V54 L70 42 V86Z', '#d8b27a', 2.1) +
            planks(30, 56, 70, 86) +
            P('M24 56 L74 38 L74 46 L24 64Z', '#8b6a4a', 2.1) +
            barrel(20, 74) +
            barrel(32, 74) +
            crate(70, 77) +
            L('M44 54 q8 6 16 0 M44 60 q8 6 16 0', 1.3, '#9ab') +
            L('M44 54 V66 M60 54 V66', 1.4),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            R(10, 52, 80, 34, 2, '#e4cfa1', 2.2) +
            P('M6 54 L50 36 L94 54Z', '#9a6b3d', 2.2) +
            L('M12 52 L50 39 L88 52', 1.2, 'rgba(255,255,255,.35)') +
            door(14, 60, 14, 26, '#a8693a') +
            door(43, 60, 14, 26, '#7a4c26') +
            door(72, 60, 14, 26, '#3f6fb5') +
            C(21, 52, 4.5, '#fff', 1.5) +
            L('M18.5 52 h5 M21 49.5 v5', 1) +
            C(50, 52, 4.5, '#f7ecd8', 1.5) +
            F('M47 54 h6 l-1 -5 h-4Z', '#e8364b') +
            C(79, 52, 4.5, '#fff', 1.5) +
            L('M76 50 q3 4 6 0 M76 54 q3 -4 6 0', 1.1) +
            barrel(2, 75) +
            barrel(88, 75),
    ],
    // ---------- Suite d'Armand : pavillon du chef → petit hôtel ----------
    armand: [
        () =>
            SHADOW(50, 87, 34, 3.2) +
            L('M28 86 V50 M72 86 V50', 2.6) +
            P('M22 52 Q50 24 78 52 Q50 46 22 52Z', '#fff', 2.2) +
            P('M34 46 Q50 30 66 46', 'none', 1.3) +
            R(30, 66, 40, 20, 2, '#f7f3ea', 1.8) +
            R(30, 66, 40, 4, 0, RED, 1.4) +
            C(40, 60, 4.5, '#f7ecd8', 1.4) +
            R(37, 63, 6, 3, 0, '#f7ecd8', 1) +
            E(40, 55.5, 5, 2.8, '#fff', 0, 1.4) +
            flag(50, 30, RED),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            R(28, 12, 7, 28, 1, STONE, 1.8) +
            smoke(31.5, 8) +
            R(14, 40, 72, 46, 2, '#f7f3ea', 2.2) +
            R(14, 40, 72, 5, 0, '#e8d8b8', 1.4) +
            P('M10 42 L50 18 L90 42Z', '#2f4a7a', 2.2) +
            HL(36, 30, 9, 2.4, -24, 0.4) +
            [22, 36, 58, 72].map(x => win(x, 50, 8)).join('') +
            [22, 36, 58, 72].map(x => P(`M${x - 1} 49 h10 l-1 -3 h-8Z`, RED, 0.8)).join('') +
            R(42, 60, 16, 26, 8, '#6b3f1f', 2) +
            C(50, 56, 5, '#f2c14e', 1.8) +
            L('M47 56 h6', 1.2) +
            P('M36 62 L64 62 L61 56 L39 56Z', RED, 1.8) +
            flag(14, 40, '#f2c14e') +
            flag(86, 40, RED),
    ],
    // ---------- Piste du cargo : manche à air et hangar → aérodrome ----------
    cargo: [
        () =>
            SHADOW(50, 87, 42, 3.4) +
            P('M4 84 Q50 78 96 84 L96 87 L4 87Z', '#c9b28a', 1.6) +
            L('M12 85 h10 M34 85 h10 M56 85 h10 M78 85 h10', 1.6, '#fff') +
            R(48, 54, 36, 30, 2, '#cfd6dc', 2) +
            P('M44 56 Q66 40 88 56Z', '#8f98a2', 2.2) +
            R(58, 62, 16, 22, 1, '#5a6a7a', 1.6) +
            L('M22 84 V52', 2.2) +
            P('M22 52 l16 2 l-3 4 l-13 -2Z', '#ff7a3c', 1.4) +
            P('M28 53 l2 0.3 l-0.5 4 l-2 -0.3Z', '#fff', 0),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            P('M2 85 Q50 80 98 85 L98 87 L2 87Z', '#c9b28a', 1.6) +
            R(6, 58, 36, 28, 2, '#cfd6dc', 2) +
            P('M2 60 Q24 44 46 60Z', BLUE, 2.2) +
            R(14, 66, 20, 20, 1, '#5a6a7a', 1.6) +
            R(76, 30, 12, 56, 2, '#e9e4d8', 2) +
            R(70, 20, 24, 14, 3, '#9ad0ee', 2) +
            L('M70 27 h24', 1.2) +
            P('M68 20 L82 10 L96 20Z', RED, 1.8) +
            L('M82 10 V5', 1.6) +
            FC(82, 4.5, 1.6, '#f2c14e') +
            P('M40 78 Q46 74 56 76 L76 78 L56 81 Q46 82 40 78Z', '#fff', 1.8) +
            P('M50 77 L45 69 L52 71Z', '#e04d3a', 1.4) +
            P('M52 79 L48 84 L55 81Z', '#e04d3a', 1.4) +
            L('M40 77 v-4', 1.6),
    ],
    // ---------- Quai agrandi : ponton → grand quai avec grue ----------
    quay: [
        () =>
            L('M6 74 q6 -3 12 0 M66 78 q6 -3 12 0', 1.3, '#d4f0ff') +
            R(14, 56, 72, 8, 1.5, '#b57a45', 2) +
            [20, 38, 56, 74].map(x => R(x, 62, 5, 22, 1, WOODD, 1.6)).join('') +
            planks(14, 56, 86, 64) +
            crate(24, 47, 9) +
            crate(35, 47, 9) +
            barrel(70, 46) +
            P('M44 56 L64 56 L60 68 L48 68Z', '#c8453a', 1.8),
        () =>
            L('M64 80 q6 -3 12 0 M20 82 q6 -3 12 0', 1.3, '#d4f0ff') +
            R(0, 52, 62, 14, 2, STONE, 2.2) +
            L('M8 52 v14 M22 52 v14 M36 52 v14 M50 52 v14', 1, STONED) +
            R(40, 18, 6, 34, 1, '#d9a22a', 1.8) +
            L('M43 18 L72 24', 3, '#d9a22a') +
            L('M72 24 V38', 1.4) +
            R(68, 38, 8, 6, 1, '#7a8a96', 1.4) +
            crate(8, 43, 9) +
            crate(18, 43, 9) +
            crate(13, 34, 9) +
            barrel(26, 41) +
            P('M60 70 L98 70 L92 82 L66 82Z', '#fff', 2) +
            R(70, 60, 14, 10, 1.5, '#f7f3ea', 1.8) +
            win(73, 62, 4) +
            L('M77 60 V50', 1.6) +
            P('M77 50 l8 2 l-8 3Z', RED, 1.2),
    ],
    // ---------- Réception : kiosque d'accueil → maison d'accueil ----------
    guests: [
        () =>
            SHADOW(50, 87, 30, 3.2) +
            R(34, 54, 32, 32, 2, '#f7e3c0', 2) +
            P('M28 56 L50 36 L72 56Z', '#c8453a', 2.2) +
            door(44, 66, 12, 20, '#7a4c26') +
            win(36, 62, 7) +
            win(57, 62, 7) +
            L('M20 86 V64', 2.2) +
            R(14, 56, 14, 9, 1.5, '#fff', 1.8) +
            L('M17 60 h8', 1.2) +
            C(50, 48, 3.5, '#f2c14e', 1.5) +
            L('M50 44.5 v-3', 1.4) +
            flag(72, 56, BLUE),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            R(14, 44, 72, 42, 2, '#f1d9a6', 2.2) +
            P('M10 46 L50 22 L90 46Z', GREEN, 2.2) +
            HL(36, 34, 9, 2.4, -24, 0.4) +
            [20, 33, 61, 74].map(x => win(x, 54, 8)).join('') +
            R(40, 58, 20, 28, 10, '#7a4c26', 2) +
            C(50, 52, 5, '#fff7e0', 1.8) +
            L('M50 52 V49 M50 52 L52.5 53.5', 1.2) +
            R(8, 74, 16, 5, 1.5, WOOD, 1.6) +
            L('M10 79 v7 M22 79 v7', 1.6) +
            R(76, 74, 16, 5, 1.5, WOOD, 1.6) +
            L('M78 79 v7 M90 79 v7', 1.6) +
            L('M32 50 q4 4 8 0 M60 50 q4 4 8 0', 1.1, '#f2c14e') +
            flag(14, 46, RED) +
            flag(86, 46, '#f2c14e'),
    ],
    // ---------- 1.200 Coteaux & treilles : pergola de vigne → loggia vigneronne à terrasses ----------
    treilles: [
        () =>
            SHADOW(50, 87, 40, 3.2) +
            R(16, 78, 68, 8, 2, STONE, 2) +
            L('M28 78 V86 M50 78 V86 M72 78 V86', 1.1, STONED) +
            [22, 50, 78].map(x => R(x - 2.5, 48, 5, 30, 1.2, WOODD, 1.8)).join('') +
            P('M14 48 Q50 38 86 48 L84 53 Q50 44 16 53Z', WOOD, 2) +
            [26, 38, 50, 62, 74].map((x, k) => C(x, 47 - (k % 2) * 2, 5.4, k % 2 ? '#6cc04a' : '#4f9e3a', 1.8)).join('') +
            grapeBunch(32, 52, '#7b2d8e') +
            grapeBunch(50, 51, '#d9b44a') +
            grapeBunch(68, 52, '#7b2d8e') +
            barrel(38, 67),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            R(12, 46, 54, 40, 2, '#f4e3c3', 2.2) +
            gable(12, 66, 24, 46, BURGUNDY) +
            R(26, 62, 24, 24, 12, '#5e3419', 2.1) +
            L('M38 62 V86', 1.3, '#f2c14e') +
            win(16, 56, 7) +
            win(55, 56, 7) +
            C(39, 38, 5, '#fff7e0', 1.7) +
            grapeBunch(39, 36.5, '#7b2d8e') +
            // Grande treille latérale chargée de grappes
            R(66, 56, 26, 4, 1.2, WOOD, 1.8) +
            R(72, 60, 4, 26, 1, WOODD, 1.7) +
            R(86, 60, 4, 26, 1, WOODD, 1.7) +
            [70, 79, 88].map((x, k) => C(x, 54, 5, k % 2 ? '#6cc04a' : '#4f9e3a', 1.7)).join('') +
            grapeBunch(74, 59, '#7b2d8e') +
            grapeBunch(84, 59, '#e0b949') +
            barrel(14, 75) +
            barrel(76, 75),
    ],
    // ---------- 1.200 Galerie des artisans : comptoir d'exposition → halle vitrée des maîtres ----------
    galerie: [
        () =>
            SHADOW(50, 87, 38, 3.2) +
            R(20, 50, 60, 36, 2, '#f9ead0', 2.1) +
            gable(20, 80, 32, 50, '#8a4a9e') +
            door(43, 64, 14, 22, '#6b3e1f') +
            R(25, 62, 13, 12, 1.8, '#d4eefc', 1.8) +
            R(62, 62, 13, 12, 1.8, '#d4eefc', 1.8) +
            FC(31.5, 70, 3, '#f2c14e') +
            FC(68.5, 70, 3, '#e8364b') +
            P('M22 56 H78 L75 50 H25Z', '#f2c14e', 1.6),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            R(12, 42, 76, 44, 2.2, '#fbf0dc', 2.2) +
            // Verrière centrale en coupole + toiture ardoise violette
            P('M8 44 L50 20 L92 44Z', '#5b3c78', 2.2) +
            P('M34 44 Q50 24 66 44Z', '#bfe6fb', 2) +
            L('M50 29 V44 M41 37 H59', 1.2, '#5b3c78') +
            R(41, 58, 18, 28, 9, '#6b3e1f', 2.1) +
            R(18, 56, 17, 16, 2, '#d8f0fc', 1.9) +
            R(65, 56, 17, 16, 2, '#d8f0fc', 1.9) +
            // Gâteau & flacon exposés en vitrine
            R(22, 66, 9, 4, 1, '#e85d75', 1.2) +
            FC(26.5, 64.5, 1.6, '#ffd23f') +
            R(71.5, 62, 4, 9, 1.2, '#7a1f34', 1.2) +
            C(50, 50, 4.4, '#ffd23f', 1.7) +
            flag(14, 44, '#f2c14e') +
            flag(86, 44, '#8a4a9e'),
    ],
};

// ---------- le chantier d'une branche : tant que le palier 2 n'est pas atteint ----------
const SITE_NAMES = {
    barn: 'Grange',
    kitchen: 'Cuisines',
    field: 'Aide au champ',
    trade: 'Commerce',
    annex: 'Annexes',
    armand: 'Suite d’Armand',
    cargo: 'Piste',
    quay: 'Quai',
    guests: 'Réception',
    treilles: 'Treilles',
    galerie: 'Galerie',
};
const site = (b, n) =>
    SHADOW(50, 78, 36, 4) +
    E(50, 72, 34, 10, '#d8b780', 0, 1.8) +
    [20, 40, 60, 80].map(x => L(`M${x} 78 V60`, 2.4)).join('') +
    L('M20 62 Q35 66 50 62 T80 62', 1.3, '#fff6e2') +
    crate(29, 66, 8) +
    R(56, 64, 13, 3.2, 1, '#e2be82', 1.3) +
    R(56, 67.2, 13, 3.2, 1, '#d2ab6c', 1.3) +
    R(26, 39, 48, 15, 3, '#fff6e4', 2) +
    L('M50 54 V63', 2.1) +
    `<text x="50" y="49.5" font-size="7.2" font-weight="800" text-anchor="middle" fill="${O}" font-family="Nunito,sans-serif">${SITE_NAMES[b] || b}</text>` +
    (n ? `<text x="50" y="33" font-size="8.2" font-weight="800" text-anchor="middle" fill="#6b4a1c" font-family="Nunito,sans-serif">${n} / 8</text>` : '');

// l'étape à dessiner : 0 chantier, 1 modeste (palier 2), 2 grande (palier 5)
export const domStage = lvl => (lvl >= 5 ? 2 : lvl >= 2 ? 1 : 0);
const STAR = (x, y, r) =>
    P(
        `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y - r * 0.25} L${x + r * 0.45} ${y + r * 0.25} L${x + r * 0.6} ${y + r} L${x} ${y + r * 0.55} L${x - r * 0.6} ${y + r} L${x - r * 0.45} ${y + r * 0.25} L${x - r} ${y - r * 0.25} L${x - r * 0.3} ${y - r * 0.3}Z`,
        '#ffd23f',
        1.3,
    );
const crown = () => L('M50 20 V4', 1.9) + P('M50 4 l13 4 l-13 5Z', '#f2c14e', 1.5) + STAR(50, 22, 4.2);
export const domPiece = (b, lvl) => {
    const art = DOM_ART[b];
    if (!art) return site(b, lvl);
    return domStage(lvl) ? art[domStage(lvl) - 1]() + (lvl >= 8 ? crown() : '') : site(b, lvl);
};
let _domSvgUid = 1;

// ---------- Arbres style Verger & Forêt Meuh (contours francs #3a2618, houppiers pommelés, reflets HL) ----------
const meuhOak = (x, y, s = 1, fruitCol = '') =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 2, 13, 3.6) +
    L('M0 2 L0 -12', 7.4) +
    L('M0 2 L0 -12', 4.2, '#8b5a2b') +
    L('M0 -7 L-6 -13 M0 -8 L6 -14', 4.2) +
    L('M0 -7 L-6 -13 M0 -8 L6 -14', 2, '#a8693a') +
    C(-8, -17, 7.6, '#489636', 2) +
    C(8, -17, 7.6, '#489636', 2) +
    C(0, -24, 9.6, '#5cb243', 2.1) +
    C(-4.5, -15.5, 6.8, '#6cc04a', 1.9) +
    C(5, -15, 6.4, '#6cc04a', 1.9) +
    HL(-4, -27, 3.6, 1.5, -22, 0.58) +
    (fruitCol
        ? C(-6, -15, 2.1, fruitCol, 1.1) + C(4.5, -18, 2.1, fruitCol, 1.1) + C(0, -12.5, 2.1, fruitCol, 1.1)
        : '') +
    `</g>`;

const meuhPine = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 2, 10.5, 3) +
    L('M0 2 L0 -9', 6.2) +
    L('M0 2 L0 -9', 3.4, '#7c4d26') +
    P('M0 -33 L11 -18 L6 -18 L13 -7 L-13 -7 L-6 -18 L-11 -18Z', '#2f7d4a', 2.1) +
    F('M0 -30 L7 -18 L3 -18 L9 -8 L0 -8Z', '#469e60', 0.82) +
    HL(-3.5, -22, 2.4, 1.2, -30, 0.38) +
    `</g>`;

const meuhBirch = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 2, 11, 3) +
    L('M0 2 L0.6 -16', 6.4) +
    L('M0 2 L0.6 -16', 3.8, '#f4f1e8') +
    L('M-1.4 -4 H1.2 M-0.8 -9 H1.8 M-1.2 -13 H1', 1.3, O) +
    C(-5.5, -19, 6.6, '#8fd053', 1.9) +
    C(6, -18, 6.4, '#8fd053', 1.9) +
    C(0.5, -25, 8.2, '#aadf65', 2) +
    HL(-2.5, -27.5, 3, 1.3, -20, 0.55) +
    `</g>`;

const meuhBush = (x, y, s = 1, flower = '#ffd23f') =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 1.8, 9.5, 2.5) +
    C(-4.5, -2.5, 4.6, '#4f9e3a', 1.8) +
    C(4.5, -2.2, 4.3, '#58ab40', 1.8) +
    C(0, -4.4, 5.2, '#6cc04a', 1.9) +
    C(-3.4, -2.6, 1.5, flower, 0.9) +
    C(2.8, -3.6, 1.4, '#fff7e0', 0.9) +
    C(4.2, -1.2, 1.4, flower, 0.9) +
    `</g>`;

const fountain = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 6, 17, 4.5) +
    E(0, 3, 15, 6.5, '#c9bfae', 0, 2) +
    E(0, 1.8, 12.2, 4.8, '#6cc0ec', 0, 1.4) +
    L('M-6 2 Q-2 0 3 2', 1.1, '#d8f3ff') +
    R(-2.6, -7, 5.2, 9, 1.5, '#dfd6c5', 1.8) +
    E(0, -7, 6.5, 2.6, '#ece3d2', 0, 1.7) +
    P('M0 -13 Q-5 -9 -4.5 -6 M0 -13 Q5 -9 4.5 -6', 'none', 1.3) +
    FC(0, -13.5, 1.6, '#d8f3ff', 0.95) +
    `</g>`;

const placette = (cx, cy, rx, ry) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#d8c9ab" stroke="#b9a581" stroke-width="1.2"/>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="${(rx * 0.86).toFixed(1)}" ry="${(ry * 0.84).toFixed(1)}" fill="#efe4cc"/>`;

const thumbBg = (uid, water = false) =>
    `<defs>` +
    `<linearGradient id="dt-sky-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#98d5f6"/><stop offset="68%" stop-color="#dff2fd"/><stop offset="100%" stop-color="#faefd6"/></linearGradient>` +
    `<linearGradient id="dt-gr-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${water ? '#68b9eb' : '#9ed96c'}"/><stop offset="100%" stop-color="${water ? '#4290cf' : '#74b649'}"/></linearGradient>` +
    `</defs>` +
    `<rect width="100" height="90" fill="url(#dt-sky-${uid})"/>` +
    `<circle cx="84" cy="14" r="7.5" fill="#ffe68c" opacity="0.78"/>` +
    (water
        ? `<path d="M0 57 Q36 52 72 56 T100 54 V90 H0Z" fill="#d9c698"/><path d="M0 62 H100 V90 H0Z" fill="url(#dt-gr-${uid})"/>`
        : `<path d="M0 62 Q30 55 62 60 T100 58 V90 H0Z" fill="#b4df7d"/><path d="M0 70 Q50 64 100 70 V90 H0Z" fill="url(#dt-gr-${uid})"/>${placette(50, 84, 38, 6.5)}`);

// la vignette d'une branche (cartes du domaine)
export const domThumb = (b, lvl) => {
    const uid = _domSvgUid++;
    return `<svg class="dom-thumb" viewBox="0 0 100 90" aria-hidden="true">${thumbBg(uid, b === 'quay' && domStage(lvl) > 0)}${domPiece(b, lvl)}</svg>`;
};

// ---------- 1.107 & 1.200 : les dépendances du domaine (10 édifices à 3 niveaux) ----------
const WORK_SITE = {
    table: 'Table d’hôtes',
    pigeon: 'Pigeonnier',
    clock: 'Horloge',
    library: 'Bibliothèque',
    wheel: 'Charron',
    post: 'Relais',
    tonnellerie: 'Tonnellerie',
    oenotheque: 'Œnothèque',
    orangerie: 'Orangerie',
    kiosque: 'Pavillon',
};
const workSite = w =>
    SHADOW(50, 78, 36, 4) +
    E(50, 72, 34, 10, '#d8b780', 0, 1.8) +
    [20, 40, 60, 80].map(x => L(`M${x} 78 V60`, 2.4)).join('') +
    L('M20 62 Q35 66 50 62 T80 62', 1.3, '#fff6e2') +
    crate(30, 66, 8) +
    R(24, 39, 52, 15, 3, '#fff6e4', 2) +
    L('M50 54 V62', 2.1) +
    `<text x="50" y="49.5" font-size="6.8" font-weight="800" text-anchor="middle" fill="${O}" font-family="Nunito,sans-serif">${WORK_SITE[w] || w}</text>`;

export const WORK_ART = {
    // une longue maison à tonnelle, des tables dehors
    table: l =>
        SHADOW(50, 87, 46, 3.4) +
        R(18, 48, 50, 38, 2, CREAM, 2.2) +
        gable(18, 68, 26, 48, '#b5533c') +
        R(54, 22, 7, 14, 1, STONE, 1.8) +
        smoke(58, 18) +
        door(36, 64, 13, 22, '#7a4c26') +
        win(23, 58, 8) +
        win(54, 58, 8) +
        R(70, 60, 24, 3, 1, WOOD, 1.5) +
        L('M72 63 V86 M92 63 V86', 2) +
        (l >= 2 ? L('M70 60 q6 6 12 0 q6 6 12 0', 1.4, GREEN) + FC(76, 63, 1.6, '#e8364b') + FC(88, 63, 1.6, '#ffd23f') : '') +
        R(74, 74, 16, 3, 1, '#fff', 1.4) +
        L('M77 77 V86 M87 77 V86', 1.6) +
        (l >= 2 ? R(4, 76, 12, 3, 1, '#fff', 1.4) + L('M6 79 V86 M14 79 V86', 1.6) : '') +
        (l >= 3 ? flag(18, 48, '#f2c14e') + C(43, 40, 4, '#fff7e0', 1.6) + STAR(43, 40, 3) : ''),
    // une tour ronde de pierre, toit pointu, des pigeons
    pigeon: l =>
        SHADOW(50, 87, 26, 3.2) +
        R(34, 40 - (l - 1) * 6, 32, 46 + (l - 1) * 6, 4, STONE, 2.2) +
        L(`M34 58 H66 M34 72 H66`, 1, 'rgba(58,38,24,.35)') +
        P(`M28 ${42 - (l - 1) * 6} Q50 ${6 - (l - 1) * 6} 72 ${42 - (l - 1) * 6}Z`, '#7a5a8c', 2.2) +
        [42, 52].map(x => R(x, 50 - (l - 1) * 4, 6, 7, 3, '#4a3524', 1.2)).join('') +
        door(44, 70, 12, 16, '#7a4c26') +
        E(72, 36, 4, 2.6, '#f4f4f4', 0, 1.2) +
        C(75.5, 34.5, 1.8, '#f4f4f4', 1.1) +
        (l >= 2 ? E(24, 30, 4, 2.6, '#d9dde2', 0, 1.2) + C(20.5, 28.5, 1.8, '#d9dde2', 1.1) : '') +
        (l >= 3 ? L('M50 12 V0', 1.6) + STAR(50, 2, 4) : ''),
    // une tour carrée avec un cadran
    clock: l =>
        SHADOW(50, 87, 28, 3.2) +
        R(36, 30 - (l - 1) * 5, 28, 56 + (l - 1) * 5, 2, '#f1d9a6', 2.2) +
        P(`M31 ${32 - (l - 1) * 5} L50 ${10 - (l - 1) * 5} L69 ${32 - (l - 1) * 5}Z`, BLUE, 2.2) +
        C(50, 46 - (l - 1) * 3, 9, '#fff7e0', 2) +
        L(`M50 ${46 - (l - 1) * 3} v-6 M50 ${46 - (l - 1) * 3} l4 3`, 1.5) +
        door(44, 68, 12, 18, '#7a4c26') +
        (l >= 2 ? R(22, 62, 14, 24, 1.5, '#e9cf9c', 2) + P('M19 63 L29 54 L39 63Z', BLUE, 1.8) + win(25, 68, 7) : '') +
        (l >= 3 ? R(64, 62, 14, 24, 1.5, '#e9cf9c', 2) + P('M61 63 L71 54 L81 63Z', BLUE, 1.8) + win(68, 68, 7) + C(50, 40, 10.5, 'none', 1.6) + L('M50 0 V5', 1.6) + STAR(50, 2, 3.6) : ''),
    // une belle bâtisse à colonnes
    library: l =>
        SHADOW(50, 87, 46, 3.4) +
        R(14, 46, 72, 40, 2, '#efe6d2', 2.2) +
        P('M9 48 L50 24 L91 48Z', '#8a6b4a', 2.2) +
        C(50, 38, 4.5, '#cfeaf7', 1.6) +
        [22, 36, 58, 72].map(x => R(x, 50, 6, 34, 1.5, '#fff', 1.6)).join('') +
        door(44, 62, 12, 24, '#5a3a22') +
        R(10, 84, 80, 3, 1, STONED, 1.4) +
        (l >= 2 ? win(29, 60, 6) + win(65, 60, 6) + R(2, 76, 9, 10, 1, '#a8693a', 1.4) + L('M4 78 v6 M7 78 v6', 0.9, '#f2c14e') : '') +
        (l >= 3 ? flag(50, 24, '#f2c14e') + R(89, 76, 9, 10, 1, '#3f6fb5', 1.4) + L('M91 78 v6 M94 78 v6', 0.9, '#f2c14e') : ''),
    // une remise ouverte, des roues contre le mur
    wheel: l =>
        SHADOW(50, 87, 44, 3.4) +
        R(16, 48, 62, 38, 2, WOOD, 2.2) +
        planks(16, 48, 78, 86) +
        P('M10 50 L47 28 L84 50Z', '#6f4a2a', 2.2) +
        R(30, 58, 30, 28, 1.5, '#3a2618', 2) +
        C(45, 74, 9, 'none', 2.4) +
        L('M45 65 V83 M36 74 H54 M39 68 L51 80 M51 68 L39 80', 1.2) +
        C(45, 74, 2, '#f2c14e', 1.2) +
        (l >= 2 ? C(86, 76, 8, 'none', 2.2) + L('M86 68 V84 M78 76 H94', 1.1) + R(4, 72, 10, 14, 1.5, '#c99a5b', 1.5) : '') +
        (l >= 3 ? R(64, 58, 10, 9, 1.2, '#cfeaf7', 1.6) + flag(78, 50, RED) + STAR(47, 40, 4) : ''),
    // une maison à porche, une boîte aux lettres, une diligence plus tard
    post: l =>
        SHADOW(50, 87, 44, 3.4) +
        R(20, 46, 52, 40, 2, '#f7ecd8', 2.2) +
        gable(20, 72, 24, 46, '#c8453a') +
        door(40, 62, 13, 24, '#3f6fb5') +
        win(25, 56, 8) +
        win(59, 56, 8) +
        R(34, 50, 25, 7, 1.5, '#f2c14e', 1.5) +
        `<text x="46.5" y="55.6" font-size="5" font-weight="700" text-anchor="middle" fill="${O}" font-family="sans-serif">POSTE</text>` +
        L('M82 86 V70', 2) +
        R(77, 62, 11, 9, 2, '#f2c14e', 1.6) +
        L('M79 66 h7', 1.1) +
        (l >= 2 ? R(2, 66, 16, 12, 2, '#3f6fb5', 1.8) + C(6, 82, 4, 'none', 1.8) + C(15, 82, 4, 'none', 1.8) + win(6, 68, 5) : '') +
        (l >= 3 ? flag(72, 46, '#f2c14e') + STAR(46, 36, 4) : ''),
    // la tonnellerie du domaine (atelier bois & barriques cerclées)
    tonnellerie: l =>
        SHADOW(50, 87, 44, 3.4) +
        R(16, 46, 58, 40, 2, '#d8b282', 2.2) +
        gable(16, 74, 24, 46, '#8b4528') +
        door(38, 60, 15, 26, '#6b3e1f') +
        win(21, 56, 9) +
        E(80, 74, 9, 12, '#a8693a', 0, 2) +
        L('M72 70 H88 M72 78 H88', 1.6, '#4a5568') +
        (l >= 2 ? E(10, 76, 7, 10, '#c47a44', 0, 1.8) + L('M4 74 H16 M4 79 H16', 1.4, '#4a5568') : '') +
        (l >= 3 ? flag(74, 46, '#a81e2c') + STAR(45, 36, 4) : ''),
    // l'œnothèque & pavillon de dégustation (verrière et façade pierre dorée)
    oenotheque: l =>
        SHADOW(50, 87, 44, 3.4) +
        R(16, 46, 68, 40, 2, '#f5e6c8', 2.2) +
        gable(16, 84, 26, 46, '#6d1b36') +
        door(43, 60, 14, 26, '#4f1226') +
        win(22, 56, 12) +
        win(66, 56, 12) +
        (l >= 2 ? R(22, 72, 12, 12, 1.5, '#8fd0f7', 1.6) + R(66, 72, 12, 12, 1.5, '#8fd0f7', 1.6) : '') +
        (l >= 3 ? flag(84, 46, '#f2c14e') + STAR(50, 36, 4.5) : ''),
    // 1.200 : l'orangerie du domaine (grande verrière cintrée en fer forgé & agrumes en caisse)
    orangerie: l =>
        SHADOW(50, 87, 45, 3.4) +
        R(14, 74, 72, 12, 2, '#efe3cb', 2.1) +
        R(16, 44, 68, 32, 3, '#d7f0fc', 2.2) +
        P('M14 46 Q50 18 86 46Z', '#bfe6fb', 2.2) +
        F('M22 44 Q50 24 52 44Z', '#ffffff', 0.42) +
        L('M32 34 V76 M50 28 V76 M68 34 V76 M16 58 H84', 1.4, '#3d5a4c') +
        R(43, 56, 14, 30, 7, '#4c6e5d', 2) +
        // Orangers visibles à travers la verrière et en caisses devant
        C(25, 65, 5.5, '#58ab40', 1.5) +
        FC(24, 64, 1.5, '#ff9a2e') +
        FC(27, 66, 1.4, '#ff9a2e') +
        C(75, 65, 5.5, '#58ab40', 1.5) +
        FC(74, 64, 1.5, '#ff9a2e') +
        (l >= 2
            ? R(5, 76, 9, 10, 1.5, WOOD, 1.6) +
              C(9.5, 70, 5.2, '#6cc04a', 1.7) +
              FC(8, 69, 1.5, '#ff9a2e') +
              R(86, 76, 9, 10, 1.5, WOOD, 1.6) +
              C(90.5, 70, 5.2, '#6cc04a', 1.7) +
              FC(92, 69, 1.5, '#ffd23f')
            : '') +
        (l >= 3 ? C(50, 25, 3.6, '#f2c14e', 1.6) + STAR(50, 17, 4) : ''),
    // 1.200 : le pavillon des gourmets (kiosque octogonal de dégustation à dôme cuivre & fanions)
    kiosque: l =>
        SHADOW(50, 87, 42, 3.4) +
        R(18, 74, 64, 12, 2.5, '#f4e3c3', 2.1) +
        [24, 40, 60, 76].map(x => R(x - 2, 46, 4, 28, 1, '#fffaf0', 1.7)).join('') +
        P('M14 48 Q50 20 86 48Z', '#3f8c78', 2.2) +
        P('M24 48 Q50 27 76 48Z', '#52ab94', 1.4) +
        R(32, 66, 36, 10, 2, WOOD, 1.8) +
        // Pièce montée & flacon sur le comptoir
        R(41, 61, 7, 5, 1.2, '#f6a5b5', 1.3) +
        FC(44.5, 59.5, 1.8, '#e8364b') +
        R(54, 59, 4, 7, 1.2, BURGUNDY, 1.3) +
        (l >= 2
            ? P('M20 48 q10 7 20 0 q10 7 20 0 q10 7 20 0', 'none', 1.5) +
              FC(30, 51, 1.8, '#ffd23f') +
              FC(50, 51, 1.8, '#e8364b') +
              FC(70, 51, 1.8, '#ffd23f')
            : '') +
        (l >= 3 ? flag(50, 27, '#f2c14e') + STAR(50, 36, 4) : ''),
};
export const workPiece = (w, lvl) => (lvl && WORK_ART[w] ? WORK_ART[w](lvl) : workSite(w));
export const workThumb = (w, lvl) => {
    const uid = _domSvgUid++;
    return `<svg class="dom-thumb" viewBox="0 0 100 90" aria-hidden="true">${thumbBg(uid)}${workPiece(w, lvl)}</svg>`;
};

// ---------- Cour des dépendances : style Village Meuh (2 terrasses, 10 emplacements sur placettes pavées, fontaine & arbres Meuh) ----------
const WSLOTS = {
    pigeon: [6, 18, 0.62],
    clock: [76, 14, 0.64],
    library: [148, 18, 0.62],
    tonnellerie: [220, 18, 0.62],
    orangerie: [292, 18, 0.62],
    table: [6, 120, 0.64],
    wheel: [78, 122, 0.63],
    post: [150, 120, 0.63],
    oenotheque: [222, 120, 0.63],
    kiosque: [292, 120, 0.63],
};
export function worksScene(levels) {
    const uid = _domSvgUid++;
    const lv = w => (levels && levels[w]) || 0;
    const defs =
        `<defs>` +
        `<linearGradient id="ws-gr-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9ed96c"/><stop offset="55%" stop-color="#90cf5f"/><stop offset="100%" stop-color="#7ec04f"/></linearGradient>` +
        `</defs>`;
    const bg =
        `<rect width="360" height="214" fill="url(#ws-gr-${uid})"/>` +
        // Coteaux doux façon Village Meuh
        `<path d="M0 0 H360 V42 Q270 28 180 38 Q90 46 0 32Z" fill="#88c759"/>` +
        `<path d="M0 112 Q110 98 220 110 T360 104 V214 H0Z" fill="#84c454" opacity="0.55"/>` +
        // Allées sablées à bordures chaudes
        `<g fill="none" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M26 78 Q180 70 334 78 M26 182 Q180 174 334 182 M180 74 V208" stroke="#cfa974" stroke-width="14"/>` +
        `<path d="M26 78 Q180 70 334 78 M26 182 Q180 174 334 182 M180 74 V208" stroke="#f5dfb0" stroke-width="10"/>` +
        `</g>` +
        // Placettes pavées sous chaque dépendance + rond-point central
        Object.values(WSLOTS)
            .map(([x, y, s]) => placette((x + 50 * s).toFixed(1), (y + 84 * s).toFixed(1), (38 * s).toFixed(1), (7.5 * s).toFixed(1)))
            .join('') +
        placette(180, 104, 24, 10) +
        fountain(180, 101, 0.85);

    const backTrees =
        meuhPine(6, 36, 0.62) +
        meuhOak(72, 34, 0.58) +
        meuhBirch(144, 34, 0.58) +
        meuhOak(216, 34, 0.58, '#e8364b') +
        meuhPine(288, 35, 0.6) +
        meuhOak(354, 38, 0.6);

    const backRow = ['pigeon', 'clock', 'library', 'tonnellerie', 'orangerie']
        .map(w => {
            const [x, y, s] = WSLOTS[w];
            return `<g class="dom-bldg-hit" data-act="domFocusBldg" data-id="${w}" transform="translate(${x} ${y}) scale(${s})">${workPiece(w, lv(w))}</g>`;
        })
        .join('');

    const midTrees =
        meuhBush(22, 108, 0.78, '#ffd23f') +
        meuhOak(114, 106, 0.64) +
        meuhOak(246, 106, 0.64, '#ff9a2e') +
        meuhBush(338, 108, 0.78, '#f26a7e');

    const frontRow = ['table', 'wheel', 'post', 'oenotheque', 'kiosque']
        .map(w => {
            const [x, y, s] = WSLOTS[w];
            return `<g class="dom-bldg-hit" data-act="domFocusBldg" data-id="${w}" transform="translate(${x} ${y}) scale(${s})">${workPiece(w, lv(w))}</g>`;
        })
        .join('');

    const frontDeco =
        meuhBush(14, 204, 0.82, '#f26a7e') +
        meuhBush(140, 206, 0.75, '#ffd23f') +
        meuhBush(220, 206, 0.75, '#ffd23f') +
        meuhBush(346, 204, 0.82, '#f26a7e');

    return `<svg class="dom-scene works-scene" viewBox="0 0 360 214" role="img" aria-label="Les dépendances du domaine">${defs}${bg}${backTrees}${backRow}${midTrees}${frontRow}${frontDeco}</svg>`;
}

// ---------- Vue d'ensemble du Grand Domaine (11 branches, style carte du Village Meuh) ----------
const fence = (x0, y, n) =>
    [...Array(n)].map((_, k) => R(x0 + k * 9, y - 7, 2.8, 8, 0.7, '#e2be82', 1.2)).join('') + L(`M${x0} ${y - 4} H${x0 + n * 9}`, 1.6, O);
const SLOTS = {
    barn: [10, 18, 0.88],
    treilles: [134, 14, 0.88],
    cargo: [252, 16, 0.88],
    field: [12, 126, 0.86],
    kitchen: [134, 122, 0.88],
    trade: [254, 124, 0.86],
    annex: [10, 236, 0.86],
    armand: [134, 230, 0.88],
    galerie: [254, 234, 0.86],
    guests: [42, 344, 0.9],
    quay: [242, 340, 0.92],
};
export function domaineScene(levels) {
    const uid = _domSvgUid++;
    const lv = b => (levels && levels[b]) || 0;
    const defs =
        `<defs>` +
        `<linearGradient id="dm-gr-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9ed96c"/><stop offset="55%" stop-color="#90cf5f"/><stop offset="100%" stop-color="#7dc04e"/></linearGradient>` +
        `</defs>`;
    const bg =
        `<rect width="360" height="466" fill="url(#dm-gr-${uid})"/>` +
        // Reliefs de prairies façon MAP_BG.village
        `<path d="M0 0 H360 V64 Q260 44 176 58 Q86 70 0 50Z" fill="#88c759"/>` +
        `<path d="M40 156 Q160 136 290 156 Q316 218 250 248 Q120 260 40 216Z" fill="#ace27d" opacity="0.48"/>` +
        `<path d="M0 326 Q110 306 210 330 L210 466 H0Z" fill="#83c354" opacity="0.58"/>` +
        // Rivière & berges sablées au sud-est sous le Grand Quai
        `<path d="M206 466 Q216 378 264 352 Q312 332 360 336 V466Z" fill="#d9c698"/>` +
        `<path d="M214 466 Q224 385 270 360 Q314 340 360 344 V466Z" fill="#68beec"/>` +
        `<path d="M224 466 Q236 396 278 372 Q318 352 360 355 V466Z" fill="#489ad6"/>` +
        `<path d="M242 436 Q262 428 282 432 M296 410 Q316 403 336 406 M268 452 Q286 447 304 450" stroke="#d4f1fd" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
        // Réseau d'allées sablées bordées reliant les 11 édifices et la grande place d'entrée
        `<g fill="none" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M178 462 V88 M54 92 Q178 82 300 92 M54 202 Q178 192 300 202 M54 312 Q178 302 298 312 M86 418 Q178 410 250 404" stroke="#cfa974" stroke-width="14.5"/>` +
        `<path d="M178 462 V88 M54 92 Q178 82 300 92 M54 202 Q178 192 300 202 M54 312 Q178 302 298 312 M86 418 Q178 410 250 404" stroke="#f5dfb0" stroke-width="10.5"/>` +
        `</g>` +
        // Placettes pavées sous les bâtiments (sauf le quai sur l'eau) + place de la fontaine à l'entrée
        Object.entries(SLOTS)
            .filter(([k]) => k !== 'quay')
            .map(([, [x, y, s]]) => placette((x + 50 * s).toFixed(1), (y + 84 * s).toFixed(1), (40 * s).toFixed(1), (8 * s).toFixed(1)))
            .join('') +
        placette(178, 392, 27, 11);

    const groundDeco =
        fence(14, 114, 7) +
        fence(254, 114, 7) +
        fence(14, 336, 6);

    const renderables = [
        ...Object.keys(SLOTS).map(b => {
            const [x, y, s] = SLOTS[b];
            return {
                y: y + 86 * s,
                svg: `<g class="dom-bldg-hit" data-act="domFocusBldg" data-id="${b}" transform="translate(${x} ${y}) scale(${s})">${domPiece(b, lv(b))}</g>`,
            };
        }),
        { y: 78, svg: meuhPine(114, 78, 0.85) },
        { y: 80, svg: meuhOak(238, 80, 0.82, '#e8364b') },
        { y: 186, svg: meuhBirch(114, 186, 0.82) },
        { y: 188, svg: meuhOak(242, 188, 0.82) },
        { y: 394, svg: fountain(178, 389, 0.95) },
        { y: 294, svg: meuhOak(114, 294, 0.85, '#ffd23f') },
        { y: 296, svg: meuhPine(242, 296, 0.84) },
        { y: 316, svg: meuhBush(344, 316, 0.88, '#ffd23f') },
        { y: 382, svg: meuhOak(20, 382, 0.9, '#e8364b') },
        { y: 408, svg: meuhBirch(60, 408, 0.86) },
        { y: 438, svg: meuhPine(24, 438, 0.92) },
        { y: 444, svg: meuhBush(56, 444, 0.92, '#f26a7e') },
        { y: 442, svg: meuhBush(208, 442, 0.86, '#ffd23f') },
    ].sort((a, b) => a.y - b.y);

    const gate =
        R(150, 446, 6, 18, 1.2, WOODD, 1.8) +
        R(200, 446, 6, 18, 1.2, WOODD, 1.8) +
        P('M148 448 Q178 434 208 448 L206 452 Q178 440 150 452Z', WOOD, 1.8) +
        `<rect x="157" y="433" width="42" height="10" rx="3" fill="#fff6e2" stroke="${O}" stroke-width="1.6"/>` +
        `<text x="178" y="440.4" font-size="6.2" font-weight="800" text-anchor="middle" fill="${O}" font-family="Nunito,sans-serif">DOMAINE</text>`;

    return `<svg class="dom-scene" viewBox="0 0 360 466" role="img" aria-label="Vue du domaine">${defs}${bg}${groundDeco}${renderables.map(r => r.svg).join('')}${gate}</svg>`;
}
