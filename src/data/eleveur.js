// Ce que la ferme de l'éleveur est seule à avoir : le chien de berger, le caractère des troupeaux, les bêtes demandées,
// et le livre des lignées, jusqu'à la race du joueur reconnue au grand Salon. La ferme entière n'en voit rien.

export const ELV = { chien: 6, caractere: 12, livre: 40, demandes: 46, concours: 60, second: 70 };

// ---------------- le chien de berger ----------------
// chaque rang : son niveau, les étoiles à gagner depuis le précédent, ce que gagnent toutes les bêtes ;
// puis la grille du jour : bêtes à rentrer, rochers, gestes au plus court [au moins, au plus]
export const ELV_RANGS = [
    { lvl: 6, name: 'Jeune chien', text: 'Il court partout, et surtout là où il ne faut pas.', rate: 0, jeu: [1, 2, 4, 8] },
    { lvl: 10, name: 'Apprenti berger', text: 'Il s’assoit quand on le lui demande. Presque toujours.', stars: 6, rate: 2, jeu: [2, 3, 5, 10] },
    { lvl: 20, name: 'Bon chien', text: 'Il connaît chaque bête, et chaque bête le connaît.', stars: 12, rate: 4, jeu: [2, 4, 7, 12] },
    { lvl: 30, name: 'Chien de berger', text: 'Un sifflement, et le troupeau se met en marche.', stars: 18, rate: 6, jeu: [3, 4, 8, 14] },
    { lvl: 45, name: 'Meneur', text: 'Il n’aboie plus : il regarde, et cela suffit.', stars: 25, rate: 8, jeu: [3, 5, 9, 16] },
    { lvl: 60, name: 'Grand meneur', text: 'Les bergers de la vallée viennent le voir travailler.', stars: 32, rate: 11, jeu: [3, 5, 10, 18] },
    { lvl: 80, name: 'Chien de légende', text: 'On raconte déjà ses exploits à la veillée.', stars: 40, rate: 15, jeu: [3, 6, 11, 20] },
];
export const ELV_GRILLE = { w: 5, h: 6, pen: 2 };
export const ELV_CONCOURS = {
    jeu: [3, 6, 12, 22],
    rivals: 4,
    prize: [
        { coins: lvl => 40000 + lvl * 2000, cocardes: 8 },
        { coins: lvl => 20000 + lvl * 1000, cocardes: 4 },
        { coins: lvl => 10000 + lvl * 500, cocardes: 2 },
    ],
};
export const ELV_SECOND = { coins: 150000, name: 'Réglisse' };

// ---------------- le caractère ----------------
// max : la force dans un troupeau où toutes les bêtes ont le caractère de leur meneuse ; la moitié si elle est seule
export const ELV_CARACTERES = {
    vive: { name: 'Vive', herd: 'Troupeau vif', icon: ['ui', 'caVive'], max: 0.15, fx: n => `production ${n} % plus rapide` },
    calme: { name: 'Calme', herd: 'Troupeau calme', icon: ['ui', 'caCalme'], max: 0.2, fx: n => `${n} % de chances d’un produit plus beau` },
    genereuse: { name: 'Généreuse', herd: 'Troupeau généreux', icon: ['ui', 'caGenereuse'], max: 0.3, fx: n => `${n} % de chances d’un produit de plus au ramassage` },
    sobre: { name: 'Sobre', herd: 'Troupeau sobre', icon: ['ui', 'caSobre'], max: 0.3, fx: n => `${n} % de repas économisés` },
    tendre: { name: 'Tendre', herd: 'Troupeau tendre', icon: ['ui', 'caTendre'], max: 0.3, fx: n => `naissances ${n} % plus rapprochées` },
};
export const ELV_CA_IDS = Object.keys(ELV_CARACTERES);
export const ELV_HERITE = 0.8; // chance qu'un petit tienne son caractère d'un de ses parents
export const ELV_MENEUSE = 3; // cœurs qu'il faut à une meneuse

// ---------------- les bêtes demandées ----------------
export const ELV_DEMANDES = { max: 3, every: 10800, pay: 1.8, perLvl: 0.006, min: lvl => lvl * 80, who: ['odile', 'rose', 'gaston', 'marcel', 'jules', 'lucie', 'paul', 'odette', 'victor', 'gaspard'] };
export const ELV_ENVIES = {
    vive: 'Il lui faut une bête qui a de l’entrain.',
    calme: 'Il y a des enfants à la maison : une bête calme, surtout.',
    genereuse: 'La famille est grande : une bête qui donne beaucoup.',
    sobre: 'Le pré est maigre : une bête qui se contente de peu.',
    tendre: 'Pour tenir compagnie : une bête affectueuse.',
};

// ---------------- le livre des lignées ----------------
export const ELV_LIVRE = {
    fondatrices: 2,
    pages: 12, // le livre s'arrête là : au-delà, les générations continuent sans page
    page: g => 2000 * g * g, // pièces pour une page : la génération, au carré
    // la note d'une bête sur 100
    note: { genes: 40, vise: 20, robe: 20, hearts: 20, genesFull: 12, viseFull: 3 },
    cadeau: 7, // jours : une fois la race reconnue
    cadeauCocardes: 10,
};
// gen : la page à avoir écrite ; tetes : bêtes adultes de la race ; notes [combien, note] ; robe : le standard choisi ; prime : une bête primée au Comice
export const ELV_ETAPES = [
    { lvl: 40, name: 'Une race sans papiers', text: 'Deux bêtes, un nom, et un livre encore vide.', rate: 0 },
    { lvl: 50, name: 'Connue du village', text: 'Au café, on reconnaît vos bêtes sans demander à qui elles sont.', gen: 3, tetes: 4, coins: 60000, rate: 5 },
    { lvl: 60, name: 'Un standard écrit', text: 'Sa robe est choisie : on sait maintenant à quoi elle doit ressembler.', gen: 4, tetes: 5, robe: true, coins: 120000, rate: 10 },
    { lvl: 70, name: 'Inscrite au canton', text: 'Le canton lui a ouvert un registre, avec un beau tampon.', gen: 6, tetes: 6, notes: [2, 45], coins: 220000, rate: 15 },
    { lvl: 80, name: 'Réputée dans la région', text: 'Des éleveurs font la route pour la voir de près.', gen: 8, tetes: 6, notes: [3, 55], coins: 360000, rate: 20 },
    { lvl: 90, name: 'Attendue à la capitale', text: 'Une lettre est arrivée, avec un sceau rouge.', gen: 10, tetes: 8, notes: [3, 62], prime: true, coins: 550000, rate: 30 },
    { lvl: 100, name: 'Reconnue au grand Salon', text: 'Son nom est gravé à côté des plus vieilles races du pays.', gen: 12, tetes: 8, notes: [5, 75], prime: true, coins: 1000000, rate: 50 },
];
