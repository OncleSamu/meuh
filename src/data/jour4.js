// La ferme d'un jour, depuis la 1.294 : ce que la version 4 des codes ajoute aux listes de jour.js et de jour3.js.
// Les anciens codes ne tirent rien d'ici : leurs fermes ne changent pas.

// ---------------- le tirage ----------------
export const GOALS4 = [
    { id: 'stages', name: 'De but en but', icon: ['ui', 'jEtapes'], prod: true, unit: 'but' },
    { id: 'sweeps', name: 'Les grands coups de faux', icon: ['ui', 'jFaux'], unit: 'coup' },
    { id: 'five', name: 'Cinq belles ventes', icon: ['ui', 'jCinqVentes'], unit: 'pièce' },
    { id: 'feast', name: 'Le banquet', icon: ['ui', 'jBanquet'], prod: true, unit: 'plat' },
    { id: 'trades', name: 'Les trois métiers', icon: ['ui', 'jMetiers'], prod: true, unit: 'tour' },
    { id: 'purse', name: 'La course aux pièces', icon: ['ui', 'jCourseSou'], unit: '', timed: 't' },
    { id: 'raise', name: 'La surenchère', icon: ['ui', 'jSurenchere'], unit: 'vente' },
    { id: 'bells', name: 'À la cloche', icon: ['ui', 'jCloche'], unit: 'point' },
];
// times : ce que donne une parcelle ; steps : la vitesse de chaque rangée ; drift : des parcelles qui partent et reviennent
export const TERRAINS4 = [
    { id: 'mini', name: 'La miniature', icon: ['ui', 'jMini'], plots: 4, times: 3, desc: '4 parcelles, qui donnent trois fois plus.' },
    { id: 'giant', name: 'La géante', icon: ['ui', 'jGeante'], plots: 48, desc: '48 parcelles à perte de vue.' },
    {
        id: 'float',
        name: 'Les jardins flottants',
        icon: ['ui', 'jFlotte'],
        plots: 12,
        moist: true,
        drift: true,
        desc: '12 radeaux toujours arrosés. Le courant en écarte deux de temps en temps, puis les ramène.',
    },
    {
        id: 'terrace',
        name: 'Les terrasses',
        icon: ['ui', 'jTerrasse'],
        plots: 18,
        steps: [1.4, 1, 0.75],
        desc: '18 parcelles sur trois étages. Celui du haut prend le soleil et pousse le plus vite.',
    },
    {
        id: 'pond',
        name: 'Autour de l’étang',
        icon: ['ui', 'jEtang'],
        plots: 24,
        shape: 'xxxxxx xoooox xoooox xxxxxx',
        hole: true,
        moist: true,
        desc: '16 parcelles autour de l’eau, qui les arrose toute seule.',
    },
    { id: 'grove', name: 'Le vieux verger', icon: ['ui', 'jVieuxVerger'], plots: 3, trees: 12, desc: '12 arbres adultes et 3 parcelles.' },
];
export const STARTS4 = [
    { id: 'tale', name: 'Le conte', icon: ['ui', 'jConte'], desc: 'La partie s’ouvre sur un avantage légendaire à choisir.' },
    { id: 'wreck', name: 'Après l’orage', icon: ['ui', 'jApresOrage'], desc: 'Des souches partout et des machines en panne, mais 250 pièces d’aide.' },
    { id: 'hive', name: 'Le rucher prêté', icon: ['ui', 'hive'], desc: 'Des abeilles pour la première moitié : tout pousse 40 % plus vite.' },
    { id: 'piles3', name: 'Trois beaux tas', icon: ['ui', 'jTas'], desc: 'Quinze de chacune de vos trois premières cultures, déjà en grange.' },
    { id: 'market', name: 'Jour de foire', icon: ['ui', 'fair'], desc: 'Tout se vend au double pendant le premier quart.' },
    { id: 'dice', name: 'Au petit bonheur', icon: ['ui', 'jDes'], desc: 'Deux avantages tirés au sort sont déjà à vous.' },
];
export const WEATHERS4 = [
    { id: 'stars', name: 'Nuit étoilée', icon: ['ui', 'jNuitClaire'], crop: 0.9, sell: 1.2, desc: 'Tout pousse 10 % moins vite, mais se vend 20 % plus cher.' },
    { id: 'storms', name: 'Orageuse', icon: ['ui', 'w_storm'], crop: 1, desc: 'Dix éclairs dans la partie : chacun mûrit une parcelle.' },
    { id: 'gusts', name: 'Giboulées', icon: ['ui', 'jGiboulee'], crop: 1, desc: 'Huit averses dans la partie : chacune arrose tout le champ.' },
];
export const RULES4 = [
    {
        id: 'veil',
        dom: 'pace',
        name: 'Contraintes voilées',
        icon: ['ui', 'jVoile'],
        desc: 'Les autres contraintes jouent dès le début, mais ne disent leur nom qu’à la mi-temps.',
    },
    { id: 'fairDays', dom: 'money', name: 'Jours de marché', icon: ['ui', 'jJourMarche'], desc: 'Le marché n’achète qu’un huitième de la partie sur deux.' },
    { id: 'over', dom: 'field', name: 'Trop mûr, c’est perdu', icon: ['ui', 'jTropMur'], desc: 'Une récolte mûre oubliée pendant un vingtième de la partie est perdue.' },
    {
        id: 'weary',
        dom: 'field',
        name: 'La terre se lasse',
        icon: ['ui', 'jSolLas'],
        desc: 'Chaque récolte ralentit sa parcelle de 6 %, jusqu’à la moitié. L’engrais la remet à neuf.',
    },
    { id: 'pricey', dom: 'money', name: 'Graines rares', icon: ['ui', 'jGraineRare'], desc: 'Les sachets de graines coûtent le double.' },
    { id: 'lateShop', dom: 'shop', name: 'L’atelier ouvre tard', icon: ['ui', 'jPorteClose'], desc: 'Aucun lot ne se lance avant la fin du premier quart.' },
    { id: 'thirty', dom: 'money', name: 'Trente ventes au plus', icon: ['ui', 'jTrente'], desc: 'Le marché ferme après votre trentième vente.' },
    { id: 'cold', dom: 'shop', name: 'Machines froides', icon: ['ui', 'jFroide'], desc: 'Une machine qui s’est arrêtée met deux fois plus de temps pour son premier lot.' },
    { id: 'roam', dom: 'pen', name: 'Bêtes fugueuses', icon: ['ui', 'jFugue'], desc: 'Huit fois dans la partie, une bête part se promener un moment.' },
    { id: 'holed', dom: 'money', name: 'La poche trouée', icon: ['ui', 'jPocheTrouee'], desc: 'La caisse perd 5 %, vingt fois dans la partie.' },
];
export const BOOSTS4 = [
    { id: 'legend', name: 'Un avantage légendaire', icon: ['ui', 'jLegende'], desc: 'Trois avantages légendaires s’ouvrent, vous en prenez un.' },
    { id: 'hour', name: 'Une heure dorée', icon: ['ui', 'jHeureOr'], desc: 'Elle commence tout de suite : tout ce que vous ramassez compte double.' },
    { id: 'umbrella', name: 'Le grand parapluie', icon: ['ui', 'jParapluie'], desc: 'Plus aucun mauvais événement jusqu’à la fin.' },
    { id: 'replant', name: 'Le semis éclair', icon: ['ui', 'jSemisEclair'], desc: 'Tout le champ libre se sème d’un coup, sans une graine.' },
    { id: 'auction', name: 'La criée', icon: ['ui', 'jCriee'], desc: 'Tout ce qui ne sert pas à votre but se vend d’un coup, une fois et demie son prix.' },
];
// bad : un événement que le porte-bonheur et le parapluie écartent
export const EVENTS4 = [
    { id: 'comet', name: 'Une comète', icon: ['ui', 'wishStar'], share: 0, desc: 'Une heure dorée commence.' },
    { id: 'geese', name: 'Des oies sauvages', icon: ['ui', 'crow'], share: 0, desc: 'Elles ont picoré la moitié de vos graines en poche.' },
    { id: 'belfry', name: 'Le clocher retarde', icon: ['ui', 'clock'], share: 0, desc: 'La partie dure un vingtième de plus.' },
    { id: 'inventor', name: 'Un inventeur de passage', icon: ['ui', 'jEtabli'], share: 0, desc: 'Votre prochain tour d’établi est offert.' },
    { id: 'snails', name: 'Des escargots', icon: ['ui', 'jEscargot'], share: 0, desc: 'Ils ont mangé jusqu’à trois jeunes pousses.' },
    { id: 'ray', name: 'Un rayon de soleil', icon: ['ui', 'w_sun'], share: 0, desc: 'Quatre parcelles sont mûres d’un coup.' },
    { id: 'crier', name: 'Le garde champêtre', icon: ['ui', 'copperBell'], share: 0.15, desc: 'Il ferme les yeux : votre première contrainte est levée.' },
    { id: 'guest', name: 'Un invité surprise', icon: ['ui', 'jDon'], share: 0, desc: 'Quelqu’un de plus veut vous parler.' },
    { id: 'lullaby', name: 'Une berceuse', icon: ['ui', 'trough'], share: 0, desc: 'Toutes vos bêtes ont mangé sans rien demander.' },
    { id: 'slump', name: 'Un marché morose', icon: ['ui', 'jLasse'], share: 0.12, desc: 'Tout se vend 30 % moins cher pour le moment.' },
    { id: 'seedWind', name: 'Un vent de graines', icon: ['ui', 'jVent'], share: 0, desc: 'Il a semé jusqu’à six parcelles vides, au hasard.' },
    { id: 'rushOrder', name: 'Une commande éclair', icon: ['ui', 'express'], share: 0.08, desc: 'Un client paie cinq fois le prix, mais il ne reste pas longtemps.' },
];
export const BAD_EVENTS = ['dry', 'thieves', 'strike', 'frost', 'broken', 'fog', 'escape', 'fox', 'noWater', 'hail', 'taxman', 'mole', 'storm', 'geese', 'snails', 'slump'];
// une ferme éclair ; la liste des durées ne s'allonge que par la fin, elle aussi
export const DURATIONS4 = [{ id: 'm3', name: '3 minutes', sec: 180, speed: 10, pause: true, slot: 'short' }];
export const DAILY4 = ['fairDays', 'weary', 'pricey', 'cold', 'roam', 'holed'];

// ---------------- les avantages ----------------
export const FAMS4 = {
    sort: {
        name: 'Bonne étoile',
        icon: ['ui', 'jElan'],
        fx: { elan: 0.3, hour: 0.3, clover: 0.05 },
        desc: 'L’élan monte 30 % plus vite, et l’heure dorée dure 30 % de plus.',
    },
};
const perk = (fam, rar, id, name, icon, desc, x) => ({ id, name, icon, desc, fam, rar, v4: 1, ...x, keep: !x.now && !x.risk });
export const PERKS4 = [
    perk('sort', 1, 'allant', 'De l’allant', ['ui', 'jElan'], 'L’élan monte 40 % plus vite.', { need: 'elan', fx: { elan: 0.4 } }),
    perk('sort', 1, 'crepuscule', 'Le long crépuscule', ['ui', 'jHeureOr'], 'L’heure dorée dure moitié plus longtemps.', { need: 'elan', fx: { hour: 0.5 } }),
    perk('sort', 2, 'trefle', 'Le trèfle à quatre feuilles', ['ui', 'jTrefle'], 'Une récolte sur dix donne le triple.', { need: 'grow', fx: { clover: 0.1 } }),
    perk('sort', 2, 'ferCheval', 'Le fer à cheval', ['ui', 'jFer'], 'Les mauvais événements passent leur chemin.', { need: 'elan', fx: { guard: 1 } }),
    perk('sort', 1, 'aveugle', 'La main dans le sac', ['ui', 'jSac'], 'Un autre avantage, tiré au sort, et 60 pièces.', {
        need: 'elan',
        now: { lucky: 1, coins: 60 },
    }),
    perk('sort', 1, 'porte', 'La porte ouverte', ['ui', 'jDon'], 'Une rencontre de plus, tout de suite.', { need: 'elan', now: { meet: 1 } }),
    perk('sort', 1, 'comete', 'Le vœu exaucé', ['ui', 'wishStar'], 'Une heure dorée commence tout de suite.', { need: 'elan', now: { hour: 1 } }),
    perk('sort', 1, 'filon', 'Le filon', ['ui', 'jLingot'], 'Toutes les dix récoltes, 40 pièces sortent de terre.', { need: 'field', fx: { vein: 40 } }),
    perk('main', 2, 'vierge', 'Terre neuve', ['ui', 'jGrasse'], 'La première récolte de chaque parcelle donne le double.', { need: 'field', fx: { first: 1 } }),
    perk('feu', 1, 'marmite', 'La grosse marmite', ['ui', 'jFourneaux'], 'Une machine qui a trois lots ou plus en file va 35 % plus vite.', {
        need: 'queue',
        fx: { pot: 0.35 },
    }),
    perk('laine', 1, 'meute', 'Plus on est', ['animal', 'sheep'], 'Chaque bête au pré rend toutes les autres 4 % plus rapides.', { need: 'beast', fx: { crowd: 0.04 } }),
    perk('sou', 1, 'fidele', 'Le client fidèle', ['ui', 'heart'], 'Un produit déjà vendu par cinq ou plus prend 3 % à chaque fois, jusqu’à 45 %.', {
        need: 'sell',
        fx: { loyal: 0.03 },
    }),
    perk('temps', 1, 'matin', 'Le lève-tôt', ['ui', 'jAube'], 'Tout va 30 % plus vite jusqu’à la mi-temps.', { fx: { early: 0.3 } }),
];
// très rares, et chacun change une règle : une ferme sur trois environ en propose
const legend = (fam, id, name, icon, desc, x) => ({ id, name, icon, desc, fam, rar: 4, v4: 1, legend: 1, ...x, keep: false });
export const LEGENDS = [
    legend('main', 'seve', 'La sève folle', ['ui', 'lSeve'], 'Tout pousse deux fois plus vite, mais plus rien ne s’achète. Chaque récolte rend sa graine.', {
        need: 'spring',
        fx: { crop: 1, tree: 1 },
        now: { rule: 'noBuy', stock: ['seeds', 12] },
    }),
    legend('main', 'memoire', 'La terre se souvient', ['ui', 'lMemoire'], 'Une parcelle récoltée se ressème toute seule, avec la même culture.', {
        need: 'resow',
        fx: { resow: 1 },
    }),
    legend('sou', 'midas', 'La main d’or', ['ui', 'lMidas'], 'Tout ce que vous ramassez rapporte aussi la moitié de son prix, mais le marché ferme pour de bon.', {
        need: 'midas',
        fx: { midas: 0.5 },
        now: { rule: 'noSell' },
    }),
    legend('temps', 'pardon', 'Le grand pardon', ['ui', 'lPardon'], 'Toutes vos contraintes tombent, jusqu’à la fin.', { need: 'pardon', now: { pardon: 1 } }),
    legend('temps', 'sablier4', 'Le sablier percé', ['ui', 'lSablier'], 'La partie dure un quart de plus.', { need: 'time', now: { dur: 0.25 } }),
    legend('laine', 'enchante', 'Le pré enchanté', ['ui', 'lPre'], 'Les bêtes mangent et se ramassent toutes seules, et donnent 30 % plus vite.', {
        need: 'beast',
        fx: { herd: 1, ration: 1, pen: 1, beast: 0.3 },
    }),
    legend('feu', 'brasier', 'Le feu éternel', ['ui', 'lFeu'], 'Les machines vont deux fois plus vite, et plus rien ne les met en panne.', { need: 'mach', fx: { mach: 1, sure: 1 } }),
    legend('sort', 'tribu', 'L’esprit de famille', ['ui', 'lFamille'], 'Deux avantages suffisent pour réunir une famille, et un autre vous est offert.', {
        need: 'elan',
        fx: { fam2: 1 },
        now: { perk: 1 },
    }),
    legend('temps', 'bouquet', 'Le bouquet final', ['ui', 'lBouquet'], 'Le dernier quart va deux fois et demie plus vite.', { fx: { rush: 1.5 } }),
    legend('main', 'jumelle4', 'La ferme jumelle', ['ui', 'lJumelle'], 'Douze parcelles de plus, déjà semées avec vos cultures.', { need: 'field', now: { sown: 12 } }),
    legend('sou', 'roi', 'Le roi du marché', ['ui', 'lRoi'], 'Tout se vend au double, mais tout s’achète au double aussi.', { need: 'king', fx: { sell: 1, off: -1 } }),
    legend('sort', 'or', 'L’âge d’or', ['ui', 'lOr'], 'L’élan monte deux fois plus vite, et l’heure dorée dure le double.', { need: 'elan', fx: { elan: 1, hour: 1 } }),
];

// ---------------- l'établi ----------------
export const BENCH4 = [
    { id: 'vane', name: 'Girouette dorée', icon: ['ui', 'jElan'], cost: 100, max: 4, need: 'elan', fx: { elan: 0.2 }, desc: 'L’élan monte 20 % plus vite.', v4: 1 },
    { id: 'cart', name: 'Charrette', icon: ['ui', 'cart'], cost: 110, max: 3, need: 'bulk', fx: { bulk: 0.15 }, desc: 'Un tas de vingt ou plus se vend 15 % plus cher.', v4: 1 },
    { id: 'gate', name: 'Clôture solide', icon: ['ui', 'jFugue'], cost: 180, max: 1, need: 'elan', fx: { guard: 1 }, desc: 'Les mauvais événements restent dehors.', v4: 1 },
];

// ---------------- les rencontres ----------------
const meet = (id, who, need, text, a, b) => ({ id, who, need, text, a, b, v4: 1 });
const NO = (t = 'Non merci', sub = 'Rien ne change') => ({ t, sub });
export const MEETS4 = [
    meet(
        'fortune4',
        'celestine',
        'elan',
        'Une carte, une seule. Elle dit toujours quelque chose.',
        { t: 'Tirer la carte', sub: 'Un avantage au sort', cost: 60, lucky: 1 },
        { t: 'Lui offrir un thé', sub: 'Votre élan monte de moitié', elan: 50 },
    ),
    meet(
        'lamp',
        'anselme',
        'elan',
        'Le soleil est bas, il dore tout. Tu restes dehors ou tu rentres ?',
        { t: 'Rester dehors', sub: 'Une heure dorée commence', hour: 1 },
        { t: 'Rentrer compter', sub: '90 pièces', coins: 90 },
    ),
    meet(
        'book4',
        'odette',
        'elan',
        'J’ai retrouvé mon livre de contes. Il manque la fin, mais le milieu est bon.',
        { t: 'L’écouter jusqu’au bout', sub: 'Un avantage légendaire, mais la partie perd un dixième', legend: 1, dur: -0.1 },
        { t: 'Une page seulement', sub: 'Un avantage à choisir, contre 90 pièces', cost: 90, perk: 1 },
    ),
    meet(
        'twinbeast',
        'agathe',
        'beast',
        'Elles sont en pleine forme. Je peux les vacciner, ou les laisser courir.',
        { t: 'Vacciner', sub: 'Les bêtes mangent sans rien coûter', cost: 80, fx: { ration: 1 } },
        { t: 'Les laisser courir', sub: 'Elles donnent deux fois plus vite, pendant un huitième', tmp: [1 / 8, { beast: 1 }] },
    ),
    meet(
        'net',
        'morgane',
        'elan',
        'Le temps tourne. Je te laisse ma bâche, ou tu fais avec ?',
        { t: 'Prendre la bâche', sub: 'Plus aucun mauvais événement', cost: 70, fx: { guard: 1 } },
        { t: 'Faire avec', sub: 'Elle vous laisse 40 pièces', coins: 40 },
    ),
    meet(
        'rows',
        'yann',
        'field',
        'Je sème tout ton champ pendant que tu souffles ?',
        { t: 'Le laisser semer', sub: 'Les parcelles libres se sèment, sans une graine', cost: 40, boost: 'replant' },
        { t: 'Lui montrer comment faire', sub: 'Ce que vous semez a un dixième d’avance', fx: { dew: 0.1 } },
    ),
    meet(
        'band',
        'margaux',
        'elan',
        'La fanfare répète. Ça donne du cœur à l’ouvrage, ou mal à la tête.',
        { t: 'Ouvrir la barrière', sub: 'L’élan monte 50 % plus vite', cost: 60, fx: { elan: 0.5 } },
        { t: 'Leur vendre à boire', sub: '80 pièces', coins: 80 },
    ),
    meet(
        'jam',
        'odile',
        'sell',
        'Je fais une grande tablée demain. Tout ce qui traîne chez toi m’intéresse.',
        { t: 'Vider le surplus', sub: 'Ce qui ne sert pas à votre but part à une fois et demie son prix', boost: 'auction' },
        { t: 'Prendre rendez-vous', sub: 'Tout se vend 10 % plus cher, jusqu’à la fin', fx: { sell: 0.1 } },
    ),
    meet(
        'clover4',
        'ines',
        'grow',
        'J’ai trouvé deux trèfles. Un pour toi, un pour moi. Ou les deux pour toi, mais ça se paie.',
        { t: 'Prendre les deux', sub: 'Une récolte sur huit donne le triple', cost: 100, fx: { clover: 0.12 } },
        { t: 'Partager', sub: 'Une récolte sur vingt donne le triple', fx: { clover: 0.05 } },
    ),
    meet(
        'oven4',
        'bruno',
        'mach',
        'J’ai une chaudière neuve qui dort. Je te la prête, ou je te la monte ?',
        { t: 'La monter', sub: 'Les machines ne tombent plus en panne, et vont 15 % plus vite', cost: 110, fx: { mach: 0.15, sure: 1 } },
        { t: 'L’emprunter', sub: 'Tout l’atelier va deux fois plus vite, pendant un huitième', tmp: [1 / 8, { mach: 1 }] },
    ),
    meet(
        'double4',
        'tiago',
        'coins',
        'Quitte ou double sur la moitié de ta caisse. Je lance, tu regardes.',
        {
            t: 'Tenter',
            sub: 'La moitié de la caisse, une chance sur deux',
            odds: [{ cash: 0.5, say: 'Le dé roule du bon côté : votre caisse grossit de moitié.' }, { cash: -0.5, say: 'Mauvais côté : la moitié de la caisse part avec Tiago.' }],
        },
        NO('Laisser le dé'),
    ),
    meet(
        'land4',
        'duval',
        'field',
        'Douze pas de terre, prêts à semer. Je les vends d’un bloc.',
        { t: 'Prendre le bloc', sub: 'Six parcelles de plus', cost: 150, plots: 6 },
        { t: 'Un coin seulement', sub: 'Deux parcelles de plus', cost: 50, plots: 2 },
    ),
    meet(
        'press',
        'octave',
        'sell',
        'Un article sur ta ferme ? Les prix montent, mais il faut recevoir du monde.',
        { t: 'Accepter', sub: 'Tout se vend 25 % plus cher, et la partie perd un vingtième', fx: { sell: 0.25 }, dur: -0.05 },
        { t: 'Rester discret', sub: '60 pièces pour la photo', coins: 60 },
    ),
    meet(
        'relief',
        'hugues',
        'pardon',
        'Une contrainte, ça se négocie. J’ai de bonnes relations là-haut.',
        { t: 'Le laisser plaider', sub: 'La première contrainte s’efface pendant un quart', boost: 'lift' },
        { t: 'Assumer', sub: 'Votre courage impressionne : 80 pièces', coins: 80 },
    ),
];

// ---------------- les défis ----------------
export const STARS4 = [
    { id: 'hours', icon: ['ui', 'jHeureOr'], text: n => (n === 1 ? 'Vivre une heure dorée' : `Vivre ${n} heures dorées`), v4: 1 },
    { id: 'legendary', icon: ['ui', 'jLegende'], text: () => 'Prendre un avantage légendaire', v4: 1 },
    { id: 'bet', icon: ['ui', 'jPari'], text: () => 'Tenir votre pari de la mi-temps', end: true, v4: 1 },
    { id: 'swift', icon: ['ui', 'medalS'], text: () => 'Avoir l’argent avant le dernier quart', v4: 1 },
    { id: 'mixed', icon: ['ui', 'jDon'], text: () => 'Prendre des avantages de quatre familles', v4: 1 },
    { id: 'sown', icon: ['ui', 'jSeme'], text: () => 'Avoir tout le champ semé en même temps', v4: 1 },
];

// ---------------- l'élan et l'heure dorée ----------------
// chaque récolte, ramassage ou lot récupéré donne de l'élan ; à cent, une heure dorée commence
export const ELAN = {
    rounds: 5, // tours complets de la ferme pour le remplir
    share: 1 / 24, // la part de la partie que dure l'heure dorée
    kinds: 3, // trois sortes d'un seul geste : l'élan monte moitié plus vite
};
// la dernière ligne droite : le dernier dixième, tout pousse un quart plus vite
export const LAST = { from: 0.9, fx: 0.25 };

// ---------------- le pari de la mi-temps ----------------
export const BETS = [
    { medal: 2, pts: 1, name: 'L’argent, au moins' },
    { medal: 3, pts: 3, name: 'L’or, au moins' },
    { medal: 4, pts: 5, name: 'Le platine' },
];

// ---------------- les rivaux ----------------
// curve : comment son score avance ; act : ce qu'il fait quand vous êtes devant, ou derrière
export const TEMPERS = {
    calm: {
        name: 'régulier',
        curve: 'line',
        lines: ['Chacun son rythme. Le mien ne change pas.', 'Tiens, tu passes devant.', 'Je te rattrape, sans courir.', 'Bien joué. Je n’ai rien à redire.', 'Tu vois, sans se presser.'],
    },
    early: {
        name: 'parti tôt',
        curve: 'early',
        lines: ['Je suis debout depuis cinq heures. Et toi ?', 'Déjà ? Je m’étais juste assis.', 'Le matin, c’est moi. Le soir, on verra.', 'Je suis parti trop vite, comme toujours.', 'L’avance du matin, ça ne se perd pas.'],
    },
    late: {
        name: 'fort en fin de partie',
        curve: 'late',
        lines: ['Profite. Je commence toujours doucement.', 'Garde ton avance, tu en auras besoin.', 'Voilà, je suis réveillé.', 'J’aurais dû me lever plus tôt.', 'Tout se joue à la fin, je te l’avais dit.'],
    },
    burst: {
        name: 'imprévisible',
        curve: 'burst',
        lines: ['Un coup je dors, un coup je cours.', 'Attends que je m’y remette.', 'Et hop. Tu ne l’avais pas vu venir.', 'J’ai couru au mauvais moment.', 'Trois coups de collier, et voilà.'],
    },
    sly: {
        name: 'farceur',
        curve: 'line',
        act: 'trick',
        lines: ['Que le meilleur gagne. Ou le plus malin.', 'Oh, tu es devant ? On va arranger ça.', 'Rien de personnel, hein.', 'Même mes farces n’ont pas suffi.', 'La ruse, c’est aussi du travail.'],
    },
    kind: {
        name: 'bon voisin',
        curve: 'line',
        act: 'help',
        lines: ['Si tu manques de quelque chose, crie.', 'Continue comme ça, c’est beau à voir.', 'Je te laisse souffler, puis je repars.', 'Je suis ravi pour toi. Vraiment.', 'La prochaine est pour toi, je le sens.'],
    },
};
export const RIVAL_TEMPER = {
    gaspard: 'calm',
    odile: 'early',
    jules: 'burst',
    ines: 'early',
    yann: 'calm',
    bruno: 'late',
    lea: 'kind',
    margaux: 'burst',
    tiago: 'sly',
    victor: 'late',
    agnes: 'kind',
    idris: 'calm',
    yasmine: 'sly',
    tuomas: 'late',
    ingrid: 'calm',
    kenji: 'early',
};

// ---------------- la ferme sans fin ----------------
// les buts s'enchaînent, et chacun rend du temps, de moins en moins ; steps : les paliers des quatre médailles
export const ENDLESS = { dur: 'm3', steps: [6, 12, 20, 30], back: k => (k < 38 ? Math.round(34 - k * 0.8) : Math.max(0, 4 - Math.floor((k - 38) / 20))), gift: 4 };

// ---------------- la saison du mois ----------------
// trois buts à l'honneur chaque mois : leurs médailles comptent double
export const MONTHS = [
    ['Le mois des réserves', ['reserve', 'cooks', 'thrift']],
    ['Le mois des fourneaux', ['cooks', 'feast', 'menu']],
    ['Le mois des semis', ['frugal', 'streak', 'most']],
    ['Le mois des giboulées', ['rainbow', 'variety', 'quality']],
    ['Le mois du pré', ['flock', 'trades', 'steady']],
    ['Le mois des courses', ['race', 'purse', 'taps']],
    ['Le mois des moissons', ['harvest', 'sweeps', 'wave']],
    ['Le mois des marchés', ['sellers', 'five', 'fortune']],
    ['Le mois des paniers', ['basket', 'two', 'piles']],
    ['Le mois des voisins', ['orders', 'happy', 'relay']],
    ['Le mois des énigmes', ['secret', 'exact', 'bingo']],
    ['Le mois des cloches', ['bells', 'stages', 'doubles']],
].map(([name, goals]) => ({ name, goals }));
export const MONTH_STEPS = [
    [4, 2],
    [10, 2],
    [18, 3],
    [28, 3],
    [40, 4],
    [54, 4],
    [70, 5],
    [90, 6],
    [115, 8],
    [145, 10],
].map(([pts, gift], k) => ({ pts, gift, deco: k === 4 || k === 9 }));

// ---------------- les cartes postales ----------------
export const POSTS = 24; // gardées dans l'album
