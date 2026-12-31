// Ce que la ferme du cuisinier est seule à avoir : l'ardoise du jour, le restaurant et sa carte de la semaine,
// les habitués, le critique, la brigade et le banquet de la vallée. La ferme entière et les autres métiers n'en voient rien.

export const CUISI = { ardoise: 6, resto: 40, habitues: 48, banquet: 50, critique: 55, maison: 65, brigade: 75, terrasse: 85 };

// ---------------- les envies : ce qu'on reconnaît à un plat (systems/cuisiferme.js, cuGouts) ----------------
// jour : ce que dit le village devant l'ardoise ; mot : le goût d'un habitué, une fois trouvé
export const ENVIES_CUISINE = {
    soupe: { mot: 'les soupes', jour: 'Il y a de la buée aux fenêtres. On voudrait quelque chose à manger à la cuillère.' },
    four: { mot: 'ce qui sort du four', jour: 'Ça sent la farine jusqu’à la fontaine. On voudrait quelque chose de doré, sorti du four.' },
    sucre: { mot: 'les desserts', jour: 'Les enfants sortent de l’école. On voudrait finir par du sucré.' },
    viande: { mot: 'la viande', jour: 'Les bûcherons descendent de la forêt. Il leur faut de la viande.' },
    jardin: { mot: 'les plats sans viande', jour: 'Le potager déborde. On voudrait un plat salé, sans viande.' },
    fruits: { mot: 'les plats aux fruits', jour: 'Les paniers reviennent du verger. On voudrait un plat avec un fruit dedans.' },
    oeufs: { mot: 'les plats aux œufs', jour: 'Les poules ont bien pondu. On voudrait un plat aux œufs.' },
    mijote: { mot: 'ce qui cuit longtemps', jour: 'Personne n’est pressé aujourd’hui. On voudrait un plat qui a cuit six minutes ou plus.' },
    vite: { mot: 'ce qui se prépare vite', jour: 'C’est jour de marché, tout le monde court. On voudrait un plat prêt en deux minutes ou moins.' },
};
export const MIJOTE = 360; // secondes de cuisson, au moins
export const VITE = 120; // au plus

// ---------------- l'ardoise : un plat du jour ----------------
export const ARDOISE = { plates: 5, per: 10, pay: 1.3, regal: 1.6, merci: 60, xp: 6 }; // une assiette de plus tous les dix niveaux ; merci, xp : par éloge et par niveau
// le cahier : les plats déjà servis, à l'ardoise ou au restaurant ; pay : ce qu'il ajoute au prix de l'ardoise et du restaurant
export const CAHIER = [
    { n: 5, coins: 400, pay: 0.02 },
    { n: 12, coins: 2500, pay: 0.04 },
    { n: 20, coins: 15000, pay: 0.06 },
    { n: 32, coins: 60000, pay: 0.09 },
    { n: 45, coins: 180000, pay: 0.12 },
    { n: 60, coins: 450000, pay: 0.15 },
];

// ---------------- le restaurant ----------------
export const SERVICES = { starter: 'Entrée', main: 'Plat', dessert: 'Dessert', maison: 'Plat de la maison' };
export const RESTO = {
    carte: ['starter', 'starter', 'main', 'main', 'dessert', 'dessert'],
    terrasse: ['main', 'dessert'], // ce que la terrasse ajoute à la carte
    portions: 12, // par plat
    every: 1200, // un client toutes les vingt minutes
    pay: 1.2,
    star: 0.1, // par étoile de la carte
    xp: 0.8, // par client et par niveau
    eloge: 60, // un client laisse un soixantième d'éloge par étoile
    ateliers: 4,
    saison: 2,
    neufs: 4,
    beaute: 0.4,
    maison: { served: 20, pay: 0.25 },
    prixTerrasse: { coins: 300000, plank: 60, stone: 80, cloth: 20 },
};
// les cinq étoiles d'une carte
export const ETOILES_CARTE = [
    { id: 'ateliers', text: 'Des plats de quatre ateliers différents' },
    { id: 'saison', text: 'Deux plats avec une culture de saison' },
    { id: 'jardin', text: 'Un plat salé sans viande' },
    { id: 'neufs', text: 'Quatre plats absents de la carte d’avant' },
    { id: 'beaute', text: 'De belles assiettes : argent, or ou mieux' },
];

// ---------------- les habitués ----------------
export const HABITUES = [
    { id: 'odette', gout: 'soupe', indice: 'À mon âge, on aime ce qui se mange à la cuillère.' },
    { id: 'paul', gout: 'four', indice: 'Je reconnais une bonne maison à l’odeur de son four.' },
    { id: 'lucie', gout: 'sucre', indice: 'Moi, je lis la carte en commençant par la fin.' },
    { id: 'gaston', gout: 'viande', indice: 'Un repas sans rôti, c’est une sieste sans oreiller.' },
    { id: 'rose', gout: 'jardin', indice: 'Je laisse les bêtes au pré. Le reste me va très bien.' },
    { id: 'odile', gout: 'fruits', indice: 'Si ça a poussé sur une branche, je le veux dans mon assiette.' },
    { id: 'marcel', gout: 'mijote', indice: 'Je sais attendre. Un plat qui a pris son temps, ça se sent.' },
    { id: 'jules', gout: 'vite', indice: 'J’ai dix minutes, pas une de plus. Qu’est-ce qui est prêt ?' },
];
export const HABITUE = { chance: 0.25, rond: 5, table: 20, pay: 0.01, friend: 3 }; // rond de serviette, puis table à son nom : 1 % chacun

// ---------------- le critique ----------------
export const CRITIQUE = { min: 4, max: 7, retour: 2, base: 5, star: 2, stock: 3, beaute: 2, coins: 40, garde: 6, cadre: 16 };

// ---------------- la brigade ----------------
export const BRIGADE = {
    commis: { name: 'Le commis', icon: ['ui', 'cuCasserole'], text: '4 portions de plus par plat', prix: [60000, 150000, 350000] },
    salle: { name: 'La serveuse', icon: ['ui', 'cuPlateau'], text: 'les clients arrivent 15 % plus vite', prix: [60000, 150000, 350000] },
    saucier: { name: 'Le saucier', icon: ['ui', 'cuLouche'], text: 'entrées et plats payés 6 % de plus', prix: [80000, 180000, 400000] },
    patissier: { name: 'La pâtissière', icon: ['ui', 'cuRouleau'], text: 'desserts payés 12 % de plus', prix: [80000, 180000, 400000] },
    second: { name: 'Le second', icon: ['ui', 'toque'], text: 'il garnit la cuisine tout seul, sans toucher à ce que vous gardez', prix: [250000] },
};
export const BRIG = { commis: 4, salle: 0.85, saucier: 0.06, patissier: 0.12 };

// ---------------- le banquet de la vallée ----------------
// chaque tablée : son niveau, les éloges à avoir reçus en tout, ce qu'elle mange ; qui : les têtes autour de la table
export const TABLEES = [
    { lvl: 50, name: 'La tablée des anciens', text: 'Ils ont connu la place sans fontaine. Ils viendront avec leur couteau.', eloges: 40, need: { bread: 40, potAuFeu: 12, tatin: 12 }, coins: 250000, qui: ['odette', 'marcel'] },
    { lvl: 60, name: 'La tablée de l’école', text: 'Trente enfants, et trente tabliers à laver.', eloges: 90, need: { crepes: 40, pizza: 15, strawberryIce: 20 }, coins: 500000, qui: ['lucie', 'jules'] },
    { lvl: 70, name: 'La tablée du marché', text: 'Ils ferment leurs étals une fois par an. Ce sera ce soir-là.', eloges: 160, need: { baguette: 60, cassoulet: 15, blackberryTart: 12 }, coins: 900000, qui: ['paul', 'rose'] },
    { lvl: 80, name: 'La tablée du hameau', text: 'Ils descendent à pied, avec des lampions pour le retour.', eloges: 240, need: { quiche: 40, truffleTagliatelle: 15, coconutFlan: 25 }, coins: 1400000, qui: ['odile', 'gaspard'] },
    { lvl: 90, name: 'La tablée des voyageurs', text: 'On ne sait pas d’où ils viennent. On sait qu’ils ont faim.', eloges: 330, need: { harira: 30, pizzaHawaii: 15, baklava: 15 }, coins: 2000000, qui: ['victor', 'gaston'] },
    { lvl: 100, name: 'Le grand banquet', text: 'Toute la vallée à la même table, et vous au bout.', eloges: 430, need: { bread: 200, mechoui: 30, giantPavlova: 20 }, coins: 3000000, qui: [] },
];
export const BANQUET = { pay: 0.03, xp: 120, jours: 7, coins: 2500 }; // par tablée ; ensuite, le panier des invités chaque semaine
