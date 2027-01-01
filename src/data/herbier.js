// L'herbier de la carte blanche : trois plantes par contrée, cueillies en expédition, mises sous presse, puis gardées dans l'atlas ou bues en tisane.
export const HERBIER = {
    perTrip: 3, // plantes à trouver par expédition
    nice: 2, // brins d'une plante sortie au bon moment ; une plante passée n'en donne qu'un
    honey: 2, // pots de miel par tisane
    perfect: 2, // tasses d'une tisane parfaite, préparée à la main
    page: 2, // pas de plus au départ dans une contrée dont la page est complète
};
const temp = (t, w = 4) => ['temp', { t, w }];
const steep = (a, b, dur = 6) => ['steep', { a, b, dur }];
const drop = (label, c, t = 0.3, w = 0.07) => ['drop', { label, c, t, w }];
const HONEY = drop('le miel', '#e8b04a');

// in : la contrée ; days : du premier au dernier jour où la sortir de la presse ; when : 'night' ou 'rain', au moment de partir
// clue : où la chercher ; press : ce que la feuille laisse deviner ; fx : ce que fait la tisane, pour une expédition
export const HERBS = {
    saxifrage: {
        in: 'banquise',
        name: 'Saxifrage pourpre',
        days: [1, 2],
        clue: 'Elle fleurit à même la glace.',
        note: 'Son nom veut dire « qui brise la pierre ». Elle fait cinq centimètres.',
        press: 'Ses petites fleurs sèchent vite.',
        tea: 'Tisane de saxifrage',
        fx: { steps: 5 },
        text: 'cinq pas de plus au départ',
        st: [temp(90), steep(0.45, 0.65), HONEY],
    },
    linaigrette: {
        in: 'banquise',
        name: 'Linaigrette',
        days: [2, 3],
        clue: 'De loin, on dirait des flocons qui refusent de tomber.',
        note: 'On en bourrait les oreillers. On y dort très bien.',
        press: 'Ses houppes gardent l’eau un bon moment.',
        tea: 'Tisane de linaigrette',
        fx: { easy: 6 },
        text: 'les six premières cases à un pas',
        st: [temp(80), steep(0.5, 0.7), HONEY],
    },
    pavot: {
        in: 'banquise',
        name: 'Pavot de minuit',
        days: [3, 3],
        when: 'night',
        clue: 'Il ne s’ouvre que si vous partez la nuit.',
        note: 'Il tourne sa fleur vers la lune, et la suit jusqu’au matin.',
        press: 'Ses pétales sont épais : il faut être patient, puis ne pas traîner.',
        tea: 'Tisane de minuit',
        fx: { see: 1 },
        text: 'à chaque pas, on voit une case plus loin',
        st: [temp(75, 3), steep(0.55, 0.72, 7), HONEY],
    },
    immortelle: {
        in: 'savane',
        name: 'Immortelle dorée',
        days: [1, 3],
        clue: 'Elle brille au ras des hautes herbes.',
        note: 'Coupée depuis un an, elle a toujours l’air cueillie du matin.',
        press: 'Déjà presque sèche. Elle porte bien son nom.',
        tea: 'Tisane d’immortelle',
        fx: { bag: 1 },
        text: 'une place de plus dans le sac',
        st: [temp(95), steep(0.5, 0.7), HONEY],
    },
    lionne: {
        in: 'savane',
        name: 'Queue-de-lion',
        days: [2, 3],
        clue: 'Le lion timide dort souvent à côté.',
        note: 'Le lion, lui, trouve la ressemblance exagérée.',
        press: 'Ses fleurs en tube sèchent sans se presser.',
        tea: 'Tisane du lion',
        fx: { tame: 1 },
        text: 'la bête sauvage se laisse approcher à coup sûr',
        st: [temp(90), steep(0.5, 0.72, 7), HONEY],
    },
    lispluie: {
        in: 'savane',
        name: 'Lis de pluie',
        days: [1, 1],
        when: 'rain',
        clue: 'Il ne sort que si vous partez sous la pluie.',
        note: 'Une averse, et la savane devient rose. Le lendemain, plus rien.',
        press: 'Fragile comme tout. Ne le laissez pas s’endormir.',
        tea: 'Tisane de pluie',
        fx: { swim: 1 },
        text: 'la rivière se passe à pied, en deux pas',
        st: [temp(80, 3), steep(0.4, 0.6), HONEY],
    },
};
export const herbsIn = region => Object.keys(HERBS).filter(id => HERBS[id].in === region);
