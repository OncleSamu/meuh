// 1.235 : les branches greffées. Un arbre mûr peut porter deux branches de fruits voisins ; certains trios sont des mélanges.
export const BRANCH = {
    lvl: 30,
    max: 2,
    resin: 2,
    takes: 10, // fruits tombés avant que la branche prenne
    life: 50, // fruits de plus dans la vie de l'arbre, par branche prise
};
// les fruits voisins : une branche ne prend que sur un tronc voisin
const LINKS = `apple-pear apple-quince pear-quince apple-crabapple pear-nashi pear-rowan
cherry-plum cherry-peach plum-mirabelle plum-apricot mirabelle-apricot apricot-peach peach-almond cherry-birdCherry plum-ume
orange-mandarin orange-lemon orange-grapefruit lemon-mandarin lemon-grapefruit orange-bitterOrange mandarin-kumquat lemon-citron lemon-lime lemon-yuzu
walnut-hazelnut walnut-chestnut hazelnut-chestnut walnut-ginkgo
fig-olive fig-pomegranate olive-pomegranate fig-grape fig-mulberry olive-argan
grape-kiwi kiwi-fig kiwi-kaki kaki-pomegranate pistachio-almond pistachio-olive pistachio-cashew pomegranate-guava
cashew-mango avocado-cinnamon avocado-nutmeg banana-papaya banana-greenCoffee coconut-date date-jujube lychee-longan dragonfruit-pricklyPear tamarind-carob
cembro-spruce cembro-juniper rowan-aronia seaBuckthorn-elderberry`;
export const linkKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const LINK_KEYS = LINKS.split(/\s+/).map(l => linkKey(...l.split('-')));
export const NEIGH = {};
for (const l of LINK_KEYS) {
    const [a, b] = l.split('-');
    (NEIGH[a] ||= []).push(b);
    (NEIGH[b] ||= []).push(a);
}
export const isNeighbor = (a, b) => (NEIGH[a] || []).includes(b);

// les effets d'un mélange, les mêmes mots que le carnet du potager
export const BLEND_FX = {
    p: { rate: 1.1, icon: 'cpPousse', text: 'pousse +10 %' },
    q: { quality: 0.08, icon: 'cpQualite', text: 'qualité +8' },
    r: { extra: 0.1, icon: 'cpRecolte', text: 'récolte +10 %' },
};
const B = (id, name, trunk, a, b, fx, hint) => ({ id, name, trunk, br: [a, b], fx, hint });
export const BLENDS = [
    B('clafoutis', 'Le clafoutis', 'plum', 'cherry', 'mirabelle', 'r', 'La quetsche aime la compagnie des petits noyaux, un rouge et un jaune.'),
    B('bocal', 'L’été en bocal', 'apricot', 'peach', 'mirabelle', 'p', 'L’abricot garde deux amis de l’été pour ses confitures.'),
    B('compote', 'La compote de Mamie', 'apple', 'pear', 'quince', 'q', 'Le coing s’ennuie sans deux vieux amis de l’automne.'),
    B('zeste', 'Le zeste', 'lemon', 'orange', 'mandarin', 'p', 'Le citron voudrait deux voisins moins acides que lui.'),
    B('treille', 'La treille', 'grape', 'kiwi', 'fig', 'r', 'Le raisin grimpe mieux avec une autre liane et un fruit du Midi.'),
    B('corbeille', 'La corbeille d’hiver', 'orange', 'mandarin', 'grapefruit', 'r', 'L’orange passe l’hiver entre une petite et une grosse cousine.'),
    B('veillee', 'La veillée', 'hazelnut', 'walnut', 'chestnut', 'r', 'La noisette veille au coin du feu avec tout ce qui a une coque.'),
    B('noyaux', 'Les noyaux', 'peach', 'cherry', 'almond', 'q', 'La pêche cache une amande, et rougit comme sa voisine.'),
    B('jardinSud', 'Le jardin du Sud', 'olive', 'fig', 'pomegranate', 'p', 'L’olivier rêve d’un jardin où tout mûrit au soleil.'),
    B('frangipane', 'La frangipane', 'almond', 'peach', 'pistachio', 'q', 'L’amande irait bien dans un gâteau, avec du rose et du vert.'),
    B('aperitif', 'L’apéritif', 'pistachio', 'almond', 'olive', 'r', 'La pistache se sert dans un bol, entre deux autres.'),
    B('bananier', 'L’ombre du bananier', 'banana', 'papaya', 'greenCoffee', 'p', 'Sous la banane, on boit une tasse avec un fruit orange.'),
    B('epices', 'Le coin des épices', 'avocado', 'cinnamon', 'nutmeg', 'q', 'L’avocat est fade tout seul : il lui faut deux épices.'),
    B('bolSale', 'Le bol salé', 'cashew', 'mango', 'pistachio', 'r', 'La noix de cajou aime le sucré des îles et le vert de la ferme.'),
    B('dessert', 'Le dessert d’automne', 'kaki', 'kiwi', 'pomegranate', 'q', 'Le kaki finit le repas avec un fruit vert et un fruit à grains.'),
    B('palmes', 'Les palmes', 'date', 'coconut', 'jujube', 'p', 'La datte cherche une palme des îles et une voisine du désert.'),
    B('marmelade', 'La marmelade', 'orange', 'bitterOrange', 'lemon', 'q', 'L’orange fait sa meilleure confiture avec une amère et un acide.'),
    B('vendangeur', 'Le goûter du vendangeur', 'fig', 'mulberry', 'grape', 'r', 'La figue se partage dans les vignes, avec une mûre pâle.'),
    B('cidreNord', 'Le cidre du Nord', 'apple', 'crabapple', 'quince', 'r', 'La pomme a une toute petite sœur dans le Nord et un cousin cotonneux.'),
    B('sauvages', 'Les cerises sauvages', 'cherry', 'birdCherry', 'plum', 'p', 'La cerise a une cousine sauvage dans la neige.'),
    B('boisHiver', 'Le bois d’hiver', 'cembro', 'spruce', 'juniper', 'r', 'Le cembro ne se plaît qu’avec des aiguilles autour de lui.'),
    B('grandZeste', 'Le grand zeste', 'lemon', 'yuzu', 'citron', 'q', 'Le citron a deux cousins lointains, l’un au désert, l’autre en Asie.'),
    B('fleurPrunier', 'Fleur de prunier', 'plum', 'ume', 'apricot', 'p', 'La quetsche a une cousine d’Asie qui fleurit rose.'),
    B('troisPoires', 'Les trois poires', 'pear', 'nashi', 'rowan', 'q', 'La poire a une sœur ronde en Asie et une cousine rouge dans le Nord.'),
];
export const blendFor = (trunk, a, b) => BLENDS.find(x => x.trunk === trunk && x.br.includes(a) && x.br.includes(b) && a !== b) || null;
// le carnet : récompenses selon le nombre de mélanges trouvés
export const BLEND_TIERS = [
    { n: 5, coins: 10000, fert: 10, graft: 'gold' },
    { n: 10, coins: 30000, fert: 15, graft: 'double' },
    { n: 16, coins: 60000, fert: 20, graft: 'eternal' },
    { n: BLENDS.length, coins: 120000, ruban: 1 },
];
