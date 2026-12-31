// 1.300 : ce que la ferme du pêcheur est seule à avoir : l'épave à remettre à flot, les sorties au large, la marée,
// les poissons de légende et la criée. La ferme entière et les autres métiers n'en voient rien.

export const PCH = { bateau: 6, sortie: 15, maree: 20, legendes: 40, criee: 48, equipage: 60, carte: 70 };

// ---------------- le bateau : pas = la distance d'une sortie, cale = les poissons qu'il rapporte ----------------
export const BATEAUX = [
    { lvl: 6, name: 'L’épave', text: 'La marée l’a laissée là il y a quarante ans. La coque sonne encore bon.', pas: 0, cale: 0 },
    { lvl: 15, name: 'La barque', text: 'Deux rames, un banc, et elle flotte.', need: { wood: 30, nail: 8, resin: 5 }, coins: 1500, pas: 9, cale: 14 },
    { lvl: 25, name: 'La barque à voile', text: 'Un mât, un carré de toile, et le vent fait le reste.', need: { plank: 15, cloth: 4, nail: 12 }, coins: 8000, pas: 10, cale: 18 },
    { lvl: 35, name: 'Le petit cotre', text: 'Deux voiles, et une vraie cale sous le pont.', need: { linen: 8, beam: 6, resin: 10 }, coins: 25000, pas: 11, cale: 24 },
    { lvl: 45, name: 'Le caseyeur', text: 'Une cabine, un moteur, et du café au chaud.', need: { hardwood: 15, hempRope: 6, ironIngot: 6 }, coins: 60000, pas: 12, cale: 30 },
    { lvl: 55, name: 'Le chalutier', text: 'Son treuil remonte ce que dix bras ne pourraient pas.', need: { copperIngot: 12, beam: 15, tools: 8 }, coins: 120000, pas: 13, cale: 38 },
    { lvl: 65, name: 'Le grand chalutier', text: 'Tout le port se range pour le laisser passer.', need: { solidOak: 15, hempRope: 12, ironIngot: 15 }, coins: 220000, pas: 14, cale: 46 },
    { lvl: 75, name: 'Le navire des glaces', text: 'Son étrave est doublée de fer : le froid ne l’arrête plus.', need: { ironIngot: 30, linen: 25, silverIngot: 8 }, coins: 360000, pas: 15, cale: 56 },
    { lvl: 85, name: 'Le trois-mâts', text: 'Les anciens pleurent en le voyant rentrer.', need: { solidOak: 40, hempRope: 25, copperIngot: 30 }, coins: 550000, pas: 16, cale: 66 },
    { lvl: 100, name: 'La Belle Marée', text: 'Elle a retrouvé son nom, ses dorures et son équipage.', need: { goldIngot: 20, solidOak: 60, linen: 60 }, coins: 1000000, pas: 18, cale: 80 },
];

// ---------------- les sorties au large ----------------
export const SORTIE = { cols: 6, rows: 7, every: 10800000, bancs: 9, recifs: 5, courants: 3, epaves: 3, phares: 1, bouteilles: 2, recifPas: 2, courantPas: 2, hautePas: 2 };
// bat : l'âge du bateau qu'il faut ; pay : ce que vaut une épave
export const MERS = [
    { id: 'baie', name: 'La baie', lvl: 15, bat: 1, pay: 250, fish: [['sardine', 10], ['mackerel', 8], ['shrimp', 6], ['seabass', 3]] },
    { id: 'archipel', name: 'L’archipel', lvl: 35, bat: 3, pay: 900, fish: [['squid', 9], ['bream', 7], ['octopus', 7], ['snapper', 5], ['seabass', 4]] },
    { id: 'large', name: 'La haute mer', lvl: 55, bat: 5, pay: 2600, fish: [['skate', 8], ['mahi', 7], ['tuna', 6], ['monkfish', 5], ['lobster', 2]] },
    { id: 'froid', name: 'Les eaux froides', lvl: 75, bat: 7, pay: 6000, fish: [['salmon', 7], ['monkfish', 7], ['lobster', 4], ['spinyLobster', 3], ['swordfish', 3]] },
    { id: 'bout', name: 'Le bout du monde', lvl: 95, bat: 8, pay: 11000, fish: [['tuna', 7], ['swordfish', 6], ['spinyLobster', 5], ['lobster', 5]] },
];
export const EQUIPAGE = {
    vigie: { name: 'La vigie', lvl: 60, coins: 80000, text: 'Elle repère les écueils autour du bateau.' },
    mousse: { name: 'Le mousse', lvl: 66, coins: 150000, text: 'Il rame quand il faut : trois milles de plus.' },
    treuil: { name: 'Le maître treuil', lvl: 72, coins: 250000, text: 'Un poisson de plus dans chaque banc.' },
};
export const CARTE = { parts: 4, chance: 0.5, coins: lvl => 20000 + lvl * 900, gems: { ruby: 2, emerald: 2 } };

// ---------------- les poissons de légende : trois indices, puis la rencontre ----------------
const G = (id, name, sorte, mer, lvl, kg, coins, clues) => ({ id, name, sorte, mer, lvl, kg, coins, clues });
export const LEGENDES = [
    G('homard', 'Vieux Barnabé', 'un homard bleu', 'baie', 40, 9, 12000, ['« Il a pincé mon grand-père, puis mon père, puis moi. »', '« Bleu comme la nuit, avec une pince plus grosse que l’autre. »', '« Il dort sous la vieille jetée quand la mer est calme. »']),
    G('sardine', 'L’Argentée', 'une sardine géante', 'baie', 42, 12, 15000, ['« Toute la baie brillait, et ce n’était qu’un seul poisson. »', '« On n’a jamais trouvé de boîte à sa taille. »', '« Elle suit les bancs, juste derrière les petites. »']),
    G('congre', 'Moustache', 'un congre', 'baie', 45, 60, 20000, ['« J’ai cru remonter une corde. La corde m’a regardé. »', '« Il a deux longs barbillons, comme mon oncle. »', '« Cherchez-le près des épaves : il y a sa chambre. »']),
    G('poulpe', 'Tante Octavie', 'un poulpe', 'archipel', 48, 45, 30000, ['« Elle a ouvert mon casier, pris le crabe et refermé la porte. »', '« Rouge en colère, rose le reste du temps. »', '« Elle collectionne les bouchons, entre deux îlots. »']),
    G('lune', 'Le Parasol', 'un poisson-lune', 'archipel', 52, 900, 38000, ['« Rond comme une assiette, et il fait la sieste sur le côté. »', '« Les mouettes se posent dessus pour se reposer. »', '« Par beau temps, il dérive au milieu de l’archipel. »']),
    G('raie', 'La Voile Noire', 'une raie manta', 'archipel', 56, 1200, 46000, ['« Une ombre est passée sous la barque, plus large qu’elle. »', '« Elle saute hors de l’eau, et retombe sans bruit. »', '« Elle tourne autour des îles, toujours dans le même sens. »']),
    G('espadon', 'L’Éclair', 'un espadon', 'large', 60, 400, 65000, ['« Il a dépassé le bateau, puis il est revenu pour le refaire. »', '« Son épée est ébréchée : il a gagné un duel contre une ancre. »', '« Il chasse là où le courant est le plus fort. »']),
    G('merou', 'Le Vieux Sourd', 'un mérou', 'large', 65, 250, 80000, ['« On a beau crier, il ne bouge pas. »', '« Des algues lui poussent sur le dos. »', '« Il garde le même rocher depuis cent ans. »']),
    G('calmar', 'Minuit', 'un calmar géant', 'large', 70, 300, 95000, ['« La mer est devenue noire d’un coup. C’était son encre. »', '« Son œil est grand comme une roue de brouette. »', '« Il remonte des grands fonds quand la lune se cache. »']),
    G('fletan', 'Barbe Blanche', 'un flétan', 'froid', 78, 320, 140000, ['« Plat comme une porte, et plus lourd qu’elle. »', '« Il a du givre au menton, été comme hiver. »', '« Il se cache sous les glaçons, le ventre au sable. »']),
    G('crabe', 'Cristal', 'un crabe des glaces', 'froid', 82, 30, 170000, ['« On voit la mer à travers sa carapace. »', '« Il marche de travers, mais il arrive toujours à l’heure. »', '« Il sort quand la banquise craque. »']),
    G('baleine', 'La Grande Dame', 'une baleine blanche', 'bout', 100, 90000, 600000, ['« Elle chante. Tout l’équipage s’est tu. »', '« Elle est blanche comme une première neige. »', '« On ne la pêche pas. On la salue. »']),
];
export const LEG_INDICES = 3;
// le combat : ce qu'on voit, et le geste qui va
export const COMBAT = { need: 5, max: 2 };
export const GESTES_MER = {
    ceder: { name: 'Donner du fil', cues: ['Il plonge d’un coup.', 'Il file droit devant.', 'La ligne siffle.'] },
    tenir: { name: 'Tenir bon', cues: ['Il secoue la tête.', 'Il tourne autour du bateau.', 'Il tire par à-coups.'] },
    ramener: { name: 'Ramener', cues: ['Il se laisse porter.', 'Il remonte vers vous.', 'La ligne mollit.'] },
};

// ---------------- la marée et la pêche à pied ----------------
export const MAREE = { cycle: 44712000 }; // 12 h 25
export const PIED = { cases: 16, trous: 6, coups: 5 };

// ---------------- la criée ----------------
export const CRIEE = { lots: 3, qty: lvl => (lvl >= 70 ? 20 : 10), start: 0.95, floor: 0.6, max: 2.6, buyers: ['morgane', 'gaston', 'marcel', 'odette'] };
