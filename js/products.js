const CATEGORIES = [
  { id: "cendriers-briquets", short: "Cendriers & briquets", name: "Cendriers & briquets", cover: "set-coeur-lucky",  intro: "Cendriers et étuis à briquet assortis, façonnés et peints à la main. Chaque set est fait pour aller ensemble." },
  { id: "vide-poches", short: "Vide-poches",        name: "Vide-poches",          cover: "plateau-cactus",   intro: "Coupelles et plateaux pour vos bagues, colliers, clés et petits trésors." },
  { id: "porte-cles", short: "Porte-clés",         name: "Porte-clés & bijoux de sac", cover: "bijou-sac-ocean", intro: "Porte-clés et bijoux de sac en argile, dont beaucoup personnalisables : initiales, prénoms, portraits…" },
  { id: "deco-cadeaux", short: "Déco & cadeaux",       name: "Déco & cadeaux",       cover: "boite-bijoux-lit", intro: "Boîte à bijoux, support de téléphone, collier : de petites pièces à offrir (ou à garder)." },
];

const MAT = "Argile, peinte à la main, vernie";
const img = (slug, n = 1) => Array.from({ length: n }, (_, i) => `images/products/${slug}-${i + 1}.jpg`);

const PRODUCTS = [
  {
    id: "set-coeur-lucky", ref: "BS-101", name: "Set Cœur « Lucky to die »", price: null, category: "cendriers-briquets",
    images: img("set-coeur-lucky", 2),
    description: "Cendrier en forme de cœur rouge bordeaux avec l'inscription « Lucky to die between ur lips — burn it », accompagné de son étui à briquet assorti orné de petits cœurs.",
    features: { Contenu: "Cendrier cœur + étui à briquet", Matière: MAT, Couleur: "Rouge bordeaux" },
  },
  {
    id: "set-vache", ref: "BS-102", name: "Set Vache", price: null, category: "cendriers-briquets",
    images: img("set-vache", 2),
    description: "Cendrier rond motif vache avec un cœur rose, et son étui à briquet assorti. Un classique tout doux.",
    features: { Contenu: "Cendrier + étui à briquet", Matière: MAT, Motif: "Vache, cœur rose" },
  },
  {
    id: "set-lys-bleu", ref: "BS-103", name: "Set Lys bleu", price: null, category: "cendriers-briquets",
    images: img("set-lys-bleu", 2),
    description: "Cendrier bleu turquoise orné de fleurs de lys jaunes en relief, avec l'étui à briquet assorti.",
    features: { Contenu: "Cendrier + étui à briquet", Matière: MAT, Motif: "Fleurs de lys en relief" },
  },
  {
    id: "set-serpent", ref: "BS-104", name: "Set Serpent", price: null, category: "cendriers-briquets",
    images: img("set-serpent", 2),
    description: "Cendrier noir et étui à briquet enlacés par un serpent jaune et noir modelé à la main.",
    features: { Contenu: "Cendrier + étui à briquet", Matière: MAT, Motif: "Serpent en relief" },
  },
  {
    id: "set-piments", ref: "BS-105", name: "Set Piments", price: null, category: "cendriers-briquets",
    images: img("set-piments", 2),
    description: "Cendrier rose pâle parsemé de petits piments rouges en relief, avec son étui à briquet assorti.",
    features: { Contenu: "Cendrier + étui à briquet", Matière: MAT, Motif: "Piments rouges en relief" },
  },
  {
    id: "set-mignon-jaune", ref: "BS-106", name: "Set Douceur jaune", price: null, category: "cendriers-briquets",
    images: img("set-mignon-jaune", 2),
    description: "Cendrier et étui à briquet jaune crème décorés d'un nœud vert, de cœurs, de petits gâteaux et d'étoiles.",
    features: { Contenu: "Cendrier + étui à briquet", Matière: MAT, Motif: "Nœud, cœurs, gourmandises" },
  },
  {
    id: "set-yin-yang-rose", ref: "BS-107", name: "Set Yin-yang cœurs", price: null, category: "cendriers-briquets",
    images: img("set-yin-yang-rose", 2),
    description: "Cendrier rose et rouge façon yin-yang avec deux petits cœurs, et l'étui à briquet rouge assorti.",
    features: { Contenu: "Cendrier + étui à briquet", Matière: MAT, Motif: "Yin-yang, cœurs" },
  },
  {
    id: "set-vinyle", ref: "BS-108", name: "Set Vinyle", price: null, category: "cendriers-briquets",
    images: img("set-vinyle", 2),
    description: "Cendrier noir façon disque vinyle avec son étiquette rouge, et l'étui à briquet assorti. Pour les amoureux de musique.",
    features: { Contenu: "Cendrier + étui à briquet", Matière: MAT, Motif: "Disque vinyle" },
  },
  {
    id: "cendrier-as-de-coeur", ref: "BS-109", name: "Cendrier As de cœur", price: null, category: "cendriers-briquets",
    images: img("cendrier-as-de-coeur"),
    description: "Cendrier rectangulaire blanc inspiré d'une carte à jouer, avec un grand cœur rouge au centre.",
    features: { Matière: MAT, Motif: "As de cœur" },
  },
  {
    id: "etui-billard", ref: "BS-110", name: "Étui à briquet Billard", price: null, category: "cendriers-briquets",
    images: img("etui-billard"),
    description: "Étui à briquet vert tapis de billard, décoré de boules de billard en relief.",
    features: { Matière: MAT, Motif: "Boules de billard" },
  },
  {
    id: "etui-araignee", ref: "BS-111", name: "Étui à briquet Araignée", price: null, category: "cendriers-briquets", isNew: true,
    images: img("etui-araignee"),
    description: "Étui à briquet rouge et noir avec une araignée en relief et un motif de toile.",
    features: { Matière: MAT, Motif: "Araignée, toile" },
  },

  {
    id: "plateau-cactus", ref: "BS-201", name: "Porte-bijoux Cactus", price: null, category: "vide-poches",
    images: img("plateau-cactus"),
    description: "Plateau terracotta avec un cactus en relief : accrochez vos bagues sur ses bras et posez colliers et bracelets autour.",
    features: { Matière: MAT, Utilisation: "Bagues, colliers, bracelets" },
  },
  {
    id: "vide-poche-damier", ref: "BS-202", name: "Vide-poche Damier", price: null, category: "vide-poches",
    images: img("vide-poche-damier"),
    description: "Plateau rectangulaire à damier noir et blanc peint à la main, parfait pour les bijoux.",
    features: { Matière: MAT, Motif: "Damier noir et blanc" },
  },
  {
    id: "vide-poches-boule-8", ref: "BS-203", name: "Vide-poches Boule 8 & Boule 6", price: null, category: "vide-poches",
    images: img("vide-poches-boule-8", 2),
    description: "Deux coupelles façon boules de billard, la 8 noire et la 6 verte. À prendre en duo ou séparément (précisez-le dans la personnalisation).",
    features: { Matière: MAT, Contenu: "Boule 8 noire et/ou boule 6 verte" },
  },
  {
    id: "vide-poche-amor", ref: "BS-204", name: "Vide-poche « Amor »", price: null, category: "vide-poches",
    images: img("vide-poche-amor"),
    description: "Plateau crème avec l'inscription « Amor » en lettres gothiques, petits cœurs et étoiles dessinés à la main.",
    features: { Matière: MAT, Motif: "Inscription « Amor »" },
  },
  {
    id: "vide-poche-smiley", ref: "BS-205", name: "Coupelle Smiley", price: null, category: "vide-poches",
    images: img("vide-poche-smiley"),
    description: "Coupelle grise bordée de noir avec un smiley à la langue tirée.",
    features: { Matière: MAT, Motif: "Smiley" },
  },

  {
    id: "bijou-sac-ocean", ref: "BS-301", name: "Bijou de sac Océan", price: null, category: "porte-cles",
    images: img("bijou-sac-ocean"),
    description: "Chaîne dorée avec dauphin, tortue, raie, étoile de mer et coquillages en argile peints à la main.",
    features: { Matière: "Argile peinte, chaîne et mousqueton dorés", Motif: "Faune marine" },
  },
  {
    id: "bijou-sac-citron", ref: "BS-302", name: "Bijou de sac Citron & lettre", price: null, category: "porte-cles",
    images: img("bijou-sac-citron"),
    description: "Mousqueton doré avec un citron, une tranche de citron et une petite enveloppe au cœur vert.",
    features: { Matière: "Argile peinte, chaîne et mousqueton dorés", Motif: "Citrons, lettre d'amour" },
  },
  {
    id: "porte-cles-palestine", ref: "BS-303", name: "Porte-clés Palestine", price: null, category: "porte-cles",
    images: img("porte-cles-palestine"),
    description: "Porte-clés avec perles aux couleurs de la Palestine, une tranche de pastèque et le drapeau en argile.",
    features: { Matière: "Argile peinte, anneau métal" },
  },
  {
    id: "porte-cles-f1", ref: "BS-304", name: "Porte-clés F1", price: null, category: "porte-cles",
    images: img("porte-cles-f1"),
    description: "Porte-clés monoplace rouge, mini maillot et drapeau à damier, pour les fans de course automobile.",
    features: { Matière: "Argile peinte, anneau métal" },
  },
  {
    id: "porte-cles-oursons", ref: "BS-305", name: "Porte-clés Oursons à initiale", price: null, category: "porte-cles", custom: true,
    images: img("porte-cles-oursons"),
    description: "Ourson brun ou panda tenant un cœur avec votre initiale. Idéal à offrir en duo.",
    features: { Matière: "Argile peinte, anneau doré", Personnalisation: "Initiale sur le cœur" },
  },
  {
    id: "porte-cles-figurine-metier", ref: "BS-306", name: "Porte-clés Figurine personnalisée", price: null, category: "porte-cles", custom: true,
    images: img("porte-cles-figurine-metier"),
    description: "Une mini-vous en argile, avec la tenue et les accessoires de votre métier, et un cœur avec votre prénom.",
    features: { Matière: "Argile peinte, anneau métal", Personnalisation: "Tenue, accessoires, prénom" },
  },
  {
    id: "porte-cles-football", ref: "BS-307", name: "Porte-clés Football personnalisé", price: null, category: "porte-cles", custom: true, isNew: true,
    images: img("porte-cles-football", 2),
    description: "Mini maillot, trophée gravé et ballon : le porte-clés pour les fans de foot, avec la date ou le texte de votre choix.",
    features: { Matière: "Argile peinte, anneau métal", Personnalisation: "Maillot, texte sur le trophée" },
  },
  {
    id: "porte-cles-couple", ref: "BS-308", name: "Porte-clés Couple personnalisé", price: null, category: "porte-cles", custom: true, isNew: true,
    images: img("porte-cles-couple"),
    description: "Deux figurines à votre image, modelées et peintes à la main d'après vos photos. Un cadeau unique pour un mariage ou un anniversaire.",
    features: { Matière: "Argile peinte, mousquetons dorés", Personnalisation: "D'après vos photos" },
  },
  {
    id: "porte-cles-boule-8", ref: "BS-309", name: "Porte-clés Boule 8 & dé", price: null, category: "porte-cles",
    images: img("porte-cles-boule-8"),
    description: "Porte-clés avec boule 8, dé, boule rayée et cœur rouge en argile.",
    features: { Matière: "Argile peinte, anneau métal" },
  },
  {
    id: "bijou-sac-aventure", ref: "BS-310", name: "Bijou de sac Aventure", price: null, category: "porte-cles", custom: true, isNew: true, compose: "charms",
    images: img("bijou-sac-aventure"),
    description: "Chaîne argentée et ses cinq charms en argile peints à la main : boussole, étoile 444, montagne enneigée, haltère et petit ordinateur. Composez le vôtre avec les symboles qui vous ressemblent.",
    features: { Matière: "Argile peinte, chaîne et mousqueton argentés", Charms: "Boussole, étoile 444, montagne, haltère, ordinateur", Personnalisation: "Choix des charms" },
  },

  {
    id: "boite-bijoux-lit", ref: "BS-401", name: "Boîte à bijoux Lit", price: null, category: "deco-cadeaux", isNew: true,
    images: img("boite-bijoux-lit", 2),
    description: "Boîte à bijoux rose en forme de petit lit, avec une couverture à flammes qui se soulève pour ranger bagues et boucles d'oreilles.",
    features: { Matière: MAT, Utilisation: "Rangement de bijoux" },
  },
  {
    id: "support-telephone-best-mom", ref: "BS-402", name: "Support téléphone « Best Mom »", price: null, category: "deco-cadeaux", custom: true,
    images: img("support-telephone-best-mom", 2),
    description: "Support de téléphone bordeaux avec une étoile « Best Mom ». Le message peut être personnalisé.",
    features: { Matière: MAT, Personnalisation: "Message sur l'étoile" },
  },
  {
    id: "collier-tresse-vert", ref: "BS-403", name: "Collier tressé pendentif vert", price: null, category: "deco-cadeaux", isNew: true,
    images: img("collier-tresse-vert"),
    description: "Cordon tressé marron et pendentif rond vert sculpté en argile.",
    features: { Matière: "Argile, cordon tressé" },
  },
  {
    id: "coupelle-bougie", ref: "BS-404", name: "Coupelle bougie", price: null, category: "deco-cadeaux",
    images: img("coupelle-bougie"),
    description: "Petite coupelle noire bordée de rose et de bleu, à la taille d'une bougie chauffe-plat.",
    features: { Matière: MAT, Utilisation: "Bougie chauffe-plat" },
  },
];
