// Le champ de courses du Trèfle d'or (1.285) : six partants, leurs rapports, et un Grand Prix par jour.
// Comme sur un vrai hippodrome : le rapport affiché est ce que le guichet rend pour une plaque misée.
export const COURSES = {
    ch: 30,
    room: 'casinoTribune',
    prix: 'casinoEcuries',
    // la part des mises que rend le guichet ; au Grand Prix, il rend tout
    keep: 0.93,
    keepPrix: 1,
    // une mise ne peut pas rapporter plus qu'un numéro plein à la roulette, ou le double au Grand Prix
    cap: 36,
    prixTimes: 2,
    form: 5,
    log: 7,
};
// les casaques, dans l'ordre des dossards : [couleur, chiffre]
export const SILKS = [
    ['#d0382f', '#fff'],
    ['#3f6fb5', '#fff'],
    ['#f2c437', '#3a2618'],
    ['#3f9a55', '#fff'],
    ['#8a57b8', '#fff'],
    ['#f08fb0', '#3a2618'],
];
// deux favoris, deux chevaux moyens, deux surprises : le poids tiré pour chacun
export const CLASSES = [
    [0.24, 0.36],
    [0.19, 0.29],
    [0.11, 0.17],
    [0.08, 0.13],
    [0.035, 0.065],
    [0.02, 0.045],
];
// how : 'tete' part vite et tient ce qu'il peut, 'train' reste au milieu, 'fin' finit fort
export const STABLE = {
    biscotte: { name: 'Biscotte', robe: 'alezan', how: 'tete', text: 'Craque souvent, mais jamais avant le dernier virage.' },
    pressee: { name: 'Pas Pressée', robe: 'gris', how: 'fin', text: 'Elle attend que les autres soient fatigués.' },
    tonnerre: { name: 'Tonnerre de Brie', robe: 'noir', how: 'tete', text: 'Il part comme un orage.' },
    foin: { name: 'Foin Foin', robe: 'palomino', how: 'train', text: 'Il court mieux quand le râtelier est plein.' },
    sabot: { name: 'Sabot Verni', robe: 'baibrun', how: 'train', text: 'Toujours élégant, même dans la boue.' },
    colza: { name: 'Vent de Colza', robe: 'isabelle', how: 'fin', text: 'On ne le voit pas venir, on le sent passer.' },
    creme: { name: 'Café Crème', robe: 'creme', how: 'tete', text: 'Bien réveillée dès le départ.' },
    lurette: { name: 'Belle Lurette', robe: 'rouan', how: 'fin', text: 'La doyenne. Elle connaît tous les raccourcis.' },
    peut: { name: 'Sauve Qui Peut', robe: 'bai', how: 'tete', text: 'Il fuit devant tout le monde, et ça marche.' },
    bouton: { name: 'Bouton d’Or', robe: 'palomino', how: 'train', text: 'La chouchoute des tribunes.' },
    quatre: { name: 'Trèfle à Quatre', robe: 'alezan', how: 'fin', text: 'Célestine l’a vu naître.' },
    lundi: { name: 'Lundi Matin', robe: 'louvet', how: 'fin', text: 'Il a du mal à démarrer.' },
    folie: { name: 'Grain de Folie', robe: 'aubere', how: 'tete', text: 'Personne ne sait ce qu’elle va faire, elle non plus.' },
    lait: { name: 'Nuage de Lait', robe: 'gris', how: 'train', text: 'Une foulée si douce qu’on ne l’entend pas.' },
    pres: { name: 'Reine des Prés', robe: 'bai', how: 'train', text: 'Elle salue la tribune en passant.' },
    escampette: { name: 'Escampette', robe: 'baibrun', how: 'tete', text: 'La barrière à peine ouverte, elle est déjà loin.' },
    perdu: { name: 'Pain Perdu', robe: 'isabelle', how: 'train', text: 'Meilleur le lendemain.' },
    heure: { name: 'Cent à l’Heure', robe: 'noir', how: 'fin', text: 'Il l’atteint parfois, en descente.' },
    carotte: { name: 'Carotte Râpée', robe: 'alezan', how: 'train', text: 'Elle suit sa carotte, pas les consignes.' },
    ruisseau: { name: 'Saute-Ruisseau', robe: 'rouan', how: 'tete', text: 'Il saute même quand il n’y a rien.' },
    minuit: { name: 'Minuit Pile', robe: 'noir', how: 'fin', text: 'Toujours à l’heure pour l’arrivée.' },
    tarte: { name: 'Tarte Tatin', robe: 'aubere', how: 'train', text: 'Elle arrive retournée, mais elle arrive.' },
    tilleul: { name: 'Vieux Tilleul', robe: 'louvet', how: 'train', text: 'Solide, et un peu lent à fleurir.' },
    poudre: { name: 'Poudre Fine', robe: 'creme', how: 'tete', text: 'Il suffit d’une étincelle.' },
};
// les façons de parier
export const PARIS = {
    gagnant: { name: 'Gagnant', n: 1, text: 'Votre cheval finit premier' },
    place: { name: 'Placé', n: 1, text: 'Votre cheval finit premier ou deuxième' },
    couple: { name: 'Couplé', n: 2, text: 'Vos deux chevaux prennent les deux premières places, dans n’importe quel ordre' },
};
export const RACE_NAMES = ['Prix des Tilleuls', 'Prix du Vieux Lavoir', 'Prix de la Fanfare', 'Prix des Moissons', 'Prix du Moulin', 'Prix de la Laiterie', 'Prix des Glaneuses', 'Prix du Clocher'];
export const PRIX_NAME = 'Grand Prix du Trèfle';
// La course racontée par Célestine. {a} et {b} sont les deux chevaux de tête.
export const CALL = {
    ready: 'Les chevaux entrent dans les stalles.',
    off: 'Ils sont partis !',
    lead: ['{a} mène le train, devant {b}.', '{a} prend la tête, {b} suit de près.'],
    change: ['{a} passe devant {b} !', 'Et voilà {a} en tête !'],
    turn: '{a} sort du virage en tête.',
    last: 'Dernière ligne droite ! {a}, {b}…',
    photo: 'Photo à l’arrivée ! C’est {a}, d’un naseau.',
    win: '{a} l’emporte devant {b} !',
};
