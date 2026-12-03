/* Mnémosyne — contenu du musée.
   kind: 'real'   = fait historique vérifié (2006-2026), avec source.
         'future' = souvenir du futur, projection imaginée (2027-2046).
   obj : objet 3D manipulable (voir scenes.js) · fx : expérience interactive (voir fx.js) */
window.MUSEE = (function () {
  const wings = [
    {
      id: 'terre', name: 'La Terre réparée', short: 'Terre', color: '#4fd18b', obj: 'earth',
      tagline: 'Climat, énergie, vivant',
      intro: "On disait la planète perdue. Cette salle raconte comment l'Humanité a cessé d'abîmer la Terre, puis a appris à la soigner.",
      chord: [110, 164.8, 220, 277.2]
    },
    {
      id: 'corps', name: 'Le Corps réécrit', short: 'Corps', color: '#ff6f91', obj: 'helix',
      tagline: 'Santé, génome, médecine',
      intro: "En quarante ans, on est passés de lire le vivant à savoir le corriger. Une salle de guérisons, de patience et de hasards.",
      chord: [98, 146.8, 196, 246.9]
    },
    {
      id: 'esprit', name: "L'Esprit élargi", short: 'Esprit', color: '#b18cff', obj: 'brain',
      tagline: 'Savoir, langage, intelligences',
      intro: "Des machines qui voient, qui parlent, qui replient les protéines, et des humains qui parlent enfin aux baleines.",
      chord: [130.8, 196, 261.6, 329.6]
    },
    {
      id: 'cosmos', name: 'Le Cosmos approché', short: 'Cosmos', color: '#5aa9ff', obj: 'blackhole',
      tagline: 'Espace, astronomie, exploration',
      intro: "On a entendu l'espace-temps vibrer, photographié un trou noir, et lancé nos premières voiles vers une autre étoile.",
      chord: [87.3, 130.8, 174.6, 220]
    },
    {
      id: 'liens', name: 'Les Liens tissés', short: 'Liens', color: '#ffc857', obj: 'web',
      tagline: 'Société, droits, solidarités',
      intro: "Les plus grandes inventions ne sont pas toujours des objets. Ici : des droits, des réseaux, des promesses tenues.",
      chord: [116.5, 174.6, 233.1, 293.7]
    },
    {
      id: 'matiere', name: 'La Matière domptée', short: 'Matière', color: '#ff7a45', obj: 'graphene',
      tagline: 'Physique, matériaux, énergie',
      intro: "Un ruban adhésif, un boson, une étoile allumée en laboratoire : la matière a livré quelques-uns de ses secrets.",
      chord: [103.8, 155.6, 207.7, 261.6]
    }
  ];

  const E = [
    /* ---------------- TERRE ---------------- */
    { id: 't-paris', wing: 'terre', year: 2015, kind: 'real', title: "L'Accord de Paris",
      lead: "Pour la première fois, presque tous les pays du monde signent le même engagement pour le climat.",
      story: [
        "Le 12 décembre 2015, au Bourget, la COP21 adopte le premier accord climatique universel. Objectif : contenir le réchauffement nettement en dessous de 2 °C, et poursuivre les efforts pour le limiter à 1,5 °C.",
        "L'accord n'a rien réglé à lui seul. Mais il a donné une direction commune, un vocabulaire et un calendrier à près de 200 délégations qui ne s'entendaient sur presque rien."
      ],
      before: ['2009', "Échec du sommet de Copenhague"], after: ['2015', 'Adopté par 196 parties'],
      people: 'COP21, présidence française, délégations de 196 parties', source: 'CCNUCC (UNFCCC), décision 1/CP.21',
      kids: "Presque tous les pays du monde ont promis ensemble de protéger le climat." },

    { id: 't-ideonella', wing: 'terre', year: 2016, kind: 'real', serendip: true, title: 'La bactérie qui mangeait le plastique',
      lead: "Dans la boue d'une usine de recyclage japonaise vivait un microbe qui se nourrit de bouteilles.",
      story: [
        "En 2016, une équipe japonaise publie dans Science la découverte d'Ideonella sakaiensis, trouvée près d'un site de recyclage de bouteilles à Sakai. Elle digère le PET grâce à deux enzymes, la PETase et la MHETase.",
        "Deux ans plus tard, en étudiant la structure de la PETase, des chercheurs de Portsmouth et du NREL fabriquent par accident une version mutante plus efficace. Le hasard venait de donner un coup de pouce à la chimie du recyclage."
      ],
      before: ['Plusieurs siècles', 'pour dégrader une bouteille PET'], after: ['Quelques semaines', 'pour la bactérie, sur un film fin'],
      people: 'Shosuke Yoshida, Kohei Oda et coll. ; John McGeehan, Gregg Beckham', source: 'Science, 2016 ; PNAS, 2018',
      kids: "Des chercheurs ont trouvé une bactérie qui mange le plastique des bouteilles !" },

    { id: 't-solaire', wing: 'terre', year: 2020, kind: 'real', fx: 'solar', title: "Le Soleil, électricité la moins chère de l'histoire",
      lead: "En quinze ans, le prix des panneaux solaires s'est effondré au point de bouleverser l'énergie mondiale.",
      story: [
        "En 2008, un watt de module photovoltaïque coûtait environ 4 dollars. En 2024, autour de 10 à 15 centimes. Cette chute, plus de trente fois, est l'une des courbes d'apprentissage les plus spectaculaires de l'histoire industrielle.",
        "En 2020, l'Agence internationale de l'énergie écrit que le solaire offre « certaines des électricités les moins chères jamais vues » et le qualifie de « nouveau roi » des marchés de l'électricité."
      ],
      before: ['~4 $/W', 'module solaire en 2008'], after: ['~0,12 $/W', 'module solaire en 2024'],
      people: 'Ingénieurs et ouvriers de toute la filière photovoltaïque', source: 'AIE, World Energy Outlook 2020 ; séries de prix IRENA / BNEF (valeurs arrondies)',
      kids: "L'électricité du Soleil est devenue la moins chère du monde." },

    { id: 't-kunming', wing: 'terre', year: 2022, kind: 'real', title: '30 % de la planète protégée',
      lead: "À Montréal, le monde s'engage à protéger 30 % des terres et des mers d'ici 2030.",
      story: [
        "Le 19 décembre 2022, la COP15 sur la biodiversité adopte le cadre mondial de Kunming-Montréal. Sa cible la plus célèbre, « 30×30 » : conserver au moins 30 % des terres, des eaux douces et des océans d'ici 2030.",
        "C'est l'équivalent pour le vivant de l'Accord de Paris : un chiffre simple, vérifiable, que chaque pays peut se voir reprocher."
      ],
      before: ['~17 %', 'des terres protégées en 2022'], after: ['30 %', 'objectif fixé pour 2030'],
      people: 'COP15, Convention sur la diversité biologique', source: 'CDB, décision 15/4 (2022)',
      kids: "Les pays ont promis de protéger presque un tiers de la nature." },

    { id: 't-ozone', wing: 'terre', year: 2023, kind: 'real', title: "Le trou dans le ciel se referme",
      lead: "La preuve qu'une catastrophe planétaire peut être réparée : la couche d'ozone cicatrise.",
      story: [
        "En janvier 2023, le panel scientifique de l'ONU confirme que la couche d'ozone est en voie de retrouver son état de 1980 : vers 2040 pour la plupart du globe, 2045 en Arctique et 2066 en Antarctique.",
        "Ce succès vient du Protocole de Montréal, qui a interdit les CFC. Il est devenu l'argument favori de tous ceux qui pensent que le climat, lui aussi, peut être sauvé."
      ],
      before: ['1985', "Découverte du trou d'ozone"], after: ['~2066', "Rétablissement prévu au-dessus de l'Antarctique"],
      people: "Panel d'évaluation scientifique OMM / PNUE", source: 'Scientific Assessment of Ozone Depletion, 2022 (publié en janvier 2023)',
      kids: "Le trou dans la couche qui nous protège du Soleil est en train de se refermer." },

    { id: 't-sahel', wing: 'terre', year: 2034, kind: 'future', title: 'La Grande Muraille Verte achevée',
      lead: "8 000 kilomètres d'arbres, de Dakar à Djibouti. Visible depuis l'orbite, comme une cicatrice qui guérit.",
      story: [
        "Lancée en 2007 par l'Union africaine, la Grande Muraille Verte avançait lentement. Tout a basculé quand les villages ont été payés pour chaque arbre encore vivant au bout de cinq ans, contrôlé par satellite.",
        "En 2034, la dernière parcelle est plantée près de Djibouti. Les nappes phréatiques remontent, les jeunes reviennent, et une nouvelle langue de commerce est née le long de la muraille."
      ],
      before: ['2007', 'Lancement du projet par l\'Union africaine'], after: ['8 000 km', 'de végétation continue'],
      people: 'Imaginé : les villages sahéliens, gardiens des arbres',
      kids: "Une immense forêt a poussé à travers toute l'Afrique pour arrêter le désert." },

    { id: 't-murs', wing: 'terre', year: 2036, kind: 'future', title: 'Les murs qui respirent',
      lead: "Une peinture vivante transforme chaque façade en feuille géante qui avale le CO₂.",
      story: [
        "La « chlorophane » est une encre de cyanobactéries enfermées dans un gel minéral. Appliquée au rouleau, elle verdit en trois jours et absorbe le carbone de l'air pour en faire du calcaire.",
        "Un immeuble de dix étages capte autant de CO₂ qu'un hectare de forêt. En 2040, repeindre sa façade est devenu un geste civique, comme trier ses déchets en 2020."
      ],
      before: ['0', 'façade vivante en 2026'], after: ['1 ha', 'de forêt par immeuble repeint'],
      people: 'Imaginé : un collectif de biologistes et de peintres en bâtiment',
      kids: "Les maisons sont peintes avec une peinture vivante qui nettoie l'air." },

    { id: 't-recif', wing: 'terre', year: 2039, kind: 'future', title: 'Le récif qui rechante',
      lead: "On a appris aux récifs morts à rechanter, et les poissons sont revenus.",
      story: [
        "En 2019, une expérience montrait que diffuser le son d'un récif en bonne santé attirait les poissons vers un récif abîmé. En 2039, des haut-parleurs sous-marins solaires et des coraux résistants à la chaleur ont relancé un tiers des récifs disparus.",
        "Le son d'un récif vivant (craquements, grognements, chants) est devenu l'un des enregistrements les plus écoutés de la décennie."
      ],
      before: ['2019', 'Premier essai d\'« enrichissement acoustique »'], after: ['1/3', 'des récifs morts relancés'],
      people: 'Imaginé, à partir des travaux réels de Gordon et coll. (Nature Communications, 2019)',
      kids: "On a fait écouter aux coraux la musique d'un récif en bonne santé, et les poissons sont revenus." },

    { id: 't-keeling', wing: 'terre', year: 2041, kind: 'future', fx: 'keeling', obj: 'earth', title: 'Le jour où la courbe a plié',
      lead: "Pour la première fois depuis la révolution industrielle, le CO₂ dans l'air baisse d'une année sur l'autre.",
      story: [
        "Depuis 1958, la courbe de Keeling, mesurée au Mauna Loa, n'avait fait que monter : 315 ppm, puis 400 en 2015, plus de 420 en 2024. Les techniciens de l'observatoire avaient pris l'habitude de ne jamais regarder la tendance.",
        "En 2041, la moyenne annuelle descend. Pas à cause d'une crise ou d'une pandémie, mais parce qu'on émet enfin moins que ce que les océans, les forêts et les murs vivants absorbent. Ce soir-là, on a sonné les cloches dans plusieurs villes."
      ],
      before: ['424 ppm', 'moyenne mesurée en 2024'], after: ['Pic', 'atteint, puis la baisse'],
      people: 'Imaginé : les équipes de mesure du Mauna Loa, depuis Charles David Keeling',
      kids: "Pour la première fois, il y a eu moins de pollution dans l'air que l'année d'avant." },

    /* ---------------- CORPS ---------------- */
    { id: 'c-ips', wing: 'corps', year: 2006, kind: 'real', fragment: 2, title: "Remonter le temps d'une cellule",
      lead: "Avec seulement quatre gènes, une cellule de peau redevient une cellule capable de tout devenir.",
      story: [
        "En août 2006, Shinya Yamanaka et Kazutoshi Takahashi publient dans Cell une découverte stupéfiante : quatre facteurs suffisent à reprogrammer une cellule adulte de souris en cellule souche pluripotente (iPS). Ils le refont avec des cellules humaines dès 2007.",
        "Plus besoin d'embryons pour obtenir des cellules souches : on peut fabriquer des neurones, des cellules cardiaques ou rétiniennes à partir d'un simple prélèvement de peau. Nobel de médecine 2012."
      ],
      before: ['Embryons', 'seule source de cellules pluripotentes'], after: ['4 gènes', 'suffisent à rajeunir une cellule'],
      people: 'Shinya Yamanaka, Kazutoshi Takahashi (Nobel 2012, avec John Gurdon)', source: 'Cell, 2006 ; Cell, 2007',
      kids: "Un savant japonais a réussi à faire redevenir « bébé » une cellule de grande personne." },

    { id: 'c-crispr', wing: 'corps', year: 2012, kind: 'real', fx: 'crispr', obj: 'helix', title: "Les ciseaux de l'ADN",
      lead: "Un système immunitaire de bactérie devient l'outil le plus précis jamais inventé pour modifier le vivant.",
      story: [
        "En juin 2012, Emmanuelle Charpentier et Jennifer Doudna montrent dans Science qu'on peut programmer la protéine Cas9 avec un ARN guide pour couper l'ADN exactement là où on le souhaite.",
        "En 2020, elles reçoivent le prix Nobel de chimie : c'est la première fois qu'un Nobel scientifique est partagé uniquement par deux femmes. Emmanuelle Charpentier est française."
      ],
      before: ['Des années', 'pour modifier un gène précis'], after: ['Quelques jours', 'avec un ARN guide et Cas9'],
      people: 'Emmanuelle Charpentier, Jennifer Doudna (Nobel 2020)', source: 'Science, 2012',
      kids: "Deux chercheuses ont inventé des « ciseaux » qui peuvent couper et réparer l'ADN." },

    { id: 'c-arnm', wing: 'corps', year: 2020, kind: 'real', serendip: true, title: 'Le vaccin conçu en un week-end',
      lead: "Quarante ans de recherche obstinée, et soudain, un vaccin en moins d'un an.",
      story: [
        "Katalin Karikó a passé des décennies à défendre l'ARN messager, rétrogradée, privée de financements. Avec Drew Weissman, elle découvre en 2005 comment le rendre invisible au système immunitaire.",
        "En janvier 2020, quelques jours après la publication du génome du SARS-CoV-2, la séquence du vaccin est conçue. Le 2 décembre 2020, le Royaume-Uni autorise le premier vaccin à ARNm. Nobel de médecine 2023."
      ],
      before: ['~10 ans', 'durée habituelle de développement d\'un vaccin'], after: ['< 1 an', 'de la séquence à l\'autorisation'],
      people: 'Katalin Karikó, Drew Weissman (Nobel 2023), BioNTech, Moderna', source: 'Immunity, 2005 ; MHRA, décembre 2020',
      kids: "Une chercheuse qui n'a jamais abandonné a permis de créer un vaccin en un temps record." },

    { id: 'c-t2t', wing: 'corps', year: 2022, kind: 'real', title: 'Le dernier morceau du génome',
      lead: "Vingt ans après le « génome humain », on lit enfin les 8 % qui manquaient.",
      story: [
        "Le génome publié en 2003 avait des trous : des régions répétitives illisibles avec les technologies de l'époque. En mars 2022, le consortium Telomere-to-Telomere publie dans Science la première séquence complète, sans aucune lacune.",
        "Plus de 3 milliards de lettres, d'un bout à l'autre de chaque chromosome. Le livre de la vie humaine n'a plus de pages blanches."
      ],
      before: ['~8 %', 'du génome encore illisible'], after: ['0 lacune', 'de télomère à télomère'],
      people: 'Consortium T2T (Karen Miga, Adam Phillippy et coll.)', source: 'Science, avril 2022',
      kids: "On a enfin lu en entier le « livre » qui décrit le corps humain." },

    { id: 'c-marche', wing: 'corps', year: 2023, kind: 'real', title: 'Remarcher par la pensée',
      lead: "Paralysé depuis douze ans, Gert-Jan remarche grâce à un pont numérique entre son cerveau et sa moelle épinière.",
      story: [
        "En 2011, un accident de vélo laisse Gert-Jan Oskam paralysé des jambes. En mai 2023, une équipe suisse et française publie dans Nature son histoire : un implant cérébral lit son intention de marcher, un second stimule sa moelle épinière.",
        "Il monte des escaliers, se tient debout pour boire un verre avec ses amis. Mieux : même implant éteint, il a récupéré une partie de ses mouvements."
      ],
      before: ['2011', 'Paralysie après un accident'], after: ['2023', 'Il marche, monte des escaliers'],
      people: 'Grégoire Courtine, Jocelyne Bloch (EPFL / CHUV), Clinatec (CEA Grenoble)', source: 'Nature, mai 2023',
      kids: "Un homme qui ne pouvait plus marcher remarche grâce à un pont électronique dans son corps." },

    { id: 'c-casgevy', wing: 'corps', year: 2023, kind: 'real', title: 'La première thérapie CRISPR',
      lead: "Onze ans après l'invention des ciseaux, la première maladie génétique soignée en les utilisant.",
      story: [
        "En novembre 2023, le Royaume-Uni autorise Casgevy, premier médicament fondé sur CRISPR, contre la drépanocytose et la bêta-thalassémie. Les États-Unis suivent en décembre.",
        "Victoria Gray, première patiente traitée aux États-Unis en 2019, vivait avec des crises de douleur terribles. Après le traitement, elles ont disparu."
      ],
      before: ['2012', "Invention de l'outil CRISPR-Cas9"], after: ['2023', 'Premier traitement autorisé'],
      people: 'Vertex, CRISPR Therapeutics, patientes et patients des essais', source: 'MHRA, 16 novembre 2023 ; FDA, 8 décembre 2023',
      kids: "Les « ciseaux à ADN » ont guéri des malades pour la première fois." },

    { id: 'c-dents', wing: 'corps', year: 2031, kind: 'future', title: 'La troisième dentition',
      lead: "Un médicament réveille les bourgeons dentaires endormis : on peut faire repousser ses dents.",
      story: [
        "Chaque humain naît avec des bourgeons d'une troisième dentition qui ne se développent jamais. En 2024, un essai clinique japonais commençait à tester un anticorps capable de les réveiller.",
        "En 2031, le traitement est autorisé. Les dentiers entrent au musée, à côté des sangsues et des machines à écrire."
      ],
      before: ['2024', 'Premier essai clinique au Japon'], after: ['Dents', 'qui repoussent à tout âge'],
      people: 'Imaginé, à partir des travaux réels de Katsu Takahashi et de l\'essai lancé à Kyoto',
      kids: "Les grands-parents peuvent maintenant faire repousser leurs dents !" },

    { id: 'c-microbiome', wing: 'corps', year: 2035, kind: 'future', title: 'La pharmacie intérieure',
      lead: "Des bactéries jardinières vivent dans l'intestin et fabriquent l'insuline au moment exact où il le faut.",
      story: [
        "Plutôt que d'avaler des médicaments, on avale des colonies : des bactéries programmées qui détectent un besoin et produisent la molécule juste nécessaire, puis s'arrêtent.",
        "Pour les diabétiques de type 1, c'est la fin des injections. Pour le reste de l'Humanité, une nouvelle idée du corps : un écosystème qu'on cultive, pas une machine qu'on répare."
      ],
      before: ['4 à 6', 'mesures de glycémie par jour'], after: ['0', 'injection'],
      people: 'Imaginé',
      kids: "De gentilles bactéries dans le ventre fabriquent les médicaments dont on a besoin." },

    { id: 'c-paludisme', wing: 'corps', year: 2038, kind: 'future', title: 'Le dernier cas de paludisme',
      lead: "La maladie qui a tué plus d'humains qu'aucune autre est déclarée éradiquée.",
      story: [
        "En 2023, l'OMS recommandait un deuxième vaccin contre le paludisme, le R21. Associé à des moustiques modifiés incapables de transmettre le parasite, il fait chuter les cas de 90 % en dix ans.",
        "En 2038, le dernier patient connu guérit dans une petite ville du Mozambique. Pour la première fois, des parents africains n'ont plus peur des moustiques."
      ],
      before: ['~600 000', 'morts par an au début des années 2020'], after: ['0', 'cas autochtone'],
      people: "Imaginé, à partir du vaccin R21 (Université d'Oxford, Serum Institute of India)",
      kids: "Une maladie transmise par les moustiques a complètement disparu." },

    { id: 'c-repousse', wing: 'corps', year: 2043, kind: 'future', title: 'Repousser comme un axolotl',
      lead: "Un doigt perdu repousse en quelques mois. L'Humanité a appris le secret de la salamandre.",
      story: [
        "L'axolotl repousse ses pattes, son cœur, une partie de son cerveau. On a fini par comprendre quels interrupteurs génétiques les humains avaient éteints au cours de l'évolution.",
        "En 2043, une jeune pianiste de Montréal retrouve l'extrémité de deux doigts. La médecine passe de réparer à faire repousser."
      ],
      before: ['Prothèse', 'seule solution après une amputation'], after: ['Repousse', 'des extrémités des membres'],
      people: 'Imaginé',
      kids: "Comme le lézard qui refait sa queue, les humains peuvent faire repousser un doigt." },

    /* ---------------- ESPRIT ---------------- */
    { id: 'e-iphone', wing: 'esprit', year: 2007, kind: 'real', title: "L'ordinateur dans la poche",
      lead: "Un téléphone, un baladeur et un navigateur Internet en un seul objet tactile.",
      story: [
        "Le 9 janvier 2007, Steve Jobs présente l'iPhone. Les smartphones existaient déjà, mais celui-ci impose l'écran tactile multipoint et l'idée d'un Internet complet dans la poche. Android suit en 2008.",
        "En moins de vingt ans, plus de la moitié de l'Humanité a accès à un smartphone : une bibliothèque, une banque, un GPS et une caméra, pour des milliards de personnes qui n'avaient jamais possédé d'ordinateur."
      ],
      before: ['2006', 'Internet surtout sur ordinateur de bureau'], after: ['> 50 %', "de l'Humanité équipée d'un smartphone"],
      people: 'Apple, puis toute l\'industrie (Android, 2008)', source: 'Keynote Macworld, 9 janvier 2007 ; GSMA',
      kids: "On a mis un ordinateur entier dans un téléphone." },

    { id: 'e-alexnet', wing: 'esprit', year: 2012, kind: 'real', title: 'La machine apprend à voir',
      lead: "Deux cartes graphiques dans une chambre, et l'intelligence artificielle change d'époque.",
      story: [
        "En 2012, Alex Krizhevsky, Ilya Sutskever et Geoffrey Hinton présentent AlexNet au concours ImageNet. Leur réseau de neurones profond, entraîné sur deux cartes graphiques de jeu, fait 15,3 % d'erreurs contre 26,2 % pour le suivant.",
        "C'est le début de l'apprentissage profond. Geoffrey Hinton recevra le prix Nobel de physique 2024 avec John Hopfield."
      ],
      before: ['26,2 %', "d'erreur pour le deuxième en 2012"], after: ['15,3 %', "d'erreur pour AlexNet"],
      people: 'Alex Krizhevsky, Ilya Sutskever, Geoffrey Hinton', source: 'NeurIPS, 2012',
      kids: "Un ordinateur a appris à reconnaître ce qu'il y a sur une photo." },

    { id: 'e-alphago', wing: 'esprit', year: 2016, kind: 'real', fx: 'go', title: 'Le coup 37',
      lead: "Une machine joue un coup qu'aucun humain n'aurait joué. Un humain lui répond par un coup divin.",
      story: [
        "En mars 2016 à Séoul, AlphaGo affronte Lee Sedol, l'un des meilleurs joueurs de go au monde. Au coup 37 de la deuxième partie, la machine joue un coup si étrange que les commentateurs croient à une erreur. C'était un coup génial.",
        "AlphaGo gagne 4 à 1. Mais dans la quatrième partie, Lee Sedol joue le coup 78, surnommé « le coup divin », et remporte la seule victoire humaine. Les joueurs de go ont depuis renouvelé leur façon de jouer."
      ],
      before: ['1997', 'Deep Blue bat Kasparov aux échecs'], after: ['4–1', 'AlphaGo bat Lee Sedol au go'],
      people: 'Lee Sedol, équipe DeepMind (David Silver, Demis Hassabis…)', source: 'Nature, 2016',
      kids: "Un ordinateur a gagné au jeu de go, le jeu de plateau le plus difficile." },

    { id: 'e-alphafold', wing: 'esprit', year: 2020, kind: 'real', fx: 'fold', title: 'Le repliement des protéines',
      lead: "Un problème vieux de cinquante ans, résolu : prédire la forme d'une protéine à partir de sa séquence.",
      story: [
        "La forme d'une protéine décide de son rôle. La déterminer prenait souvent des mois ou des années de cristallographie. En novembre 2020, au concours CASP14, AlphaFold 2 atteint une précision proche de l'expérience.",
        "En 2022, les structures prédites de plus de 200 millions de protéines sont mises en accès libre, soit presque toutes celles connues. Nobel de chimie 2024 pour Demis Hassabis et John Jumper, avec David Baker."
      ],
      before: ['~190 000', 'structures déterminées en 50 ans'], after: ['> 200 millions', 'structures prédites en accès libre'],
      people: 'John Jumper, Demis Hassabis (DeepMind), David Baker', source: 'Nature, 2021 ; base AlphaFold DB, 2022',
      kids: "Un programme devine la forme des minuscules briques qui font fonctionner notre corps." },

    { id: 'e-llm', wing: 'esprit', year: 2022, kind: 'real', title: 'On parle aux machines',
      lead: "Pour la première fois, des millions de personnes discutent avec une IA dans leur propre langue.",
      story: [
        "Le 30 novembre 2022, ChatGPT est ouvert au public. En quelques semaines, des dizaines de millions de personnes l'essaient. Les grands modèles de langage s'installent dans l'école, le travail et la création.",
        "Avec eux arrivent aussi de vraies questions : erreurs affirmées avec aplomb, énergie consommée, droits d'auteur, désinformation. Un musée honnête les expose aussi."
      ],
      before: ['Commandes', 'il fallait parler la langue des machines'], after: ['Langage naturel', 'les machines parlent la nôtre'],
      people: 'OpenAI, puis de nombreux laboratoires', source: 'Lancement public, 30 novembre 2022',
      kids: "On peut maintenant poser des questions à un ordinateur comme à une personne." },

    { id: 'e-langues', wing: 'esprit', year: 2029, kind: 'future', title: 'Plus aucune langue ne meurt',
      lead: "Chaque langue en danger a désormais son archive vivante et ses nouveaux locuteurs.",
      story: [
        "En 2026, environ 40 % des 7 000 langues du monde étaient menacées. Les derniers locuteurs ont enregistré, avec des IA de transcription, des milliers d'heures de contes, de recettes et de chansons.",
        "Depuis 2029, aucune langue n'a disparu. Des enfants apprennent l'aïnou, le ket ou le yuchi avec un tuteur qui parle comme leurs arrière-grands-parents."
      ],
      before: ['~40 %', 'des langues menacées'], after: ['0', 'langue disparue depuis 2029'],
      people: 'Imaginé : les derniers locuteurs et leurs communautés',
      kids: "Les langues rares ne disparaissent plus : on les enregistre et les enfants les apprennent." },

    { id: 'e-baleines', wing: 'esprit', year: 2033, kind: 'future', fx: 'whale', title: 'Premier dialogue avec les cachalots',
      lead: "Un groupe de cachalots répond, dans sa propre langue, à une phrase émise par des humains.",
      story: [
        "Depuis 2020, le projet CETI écoute les cachalots de la Dominique. En 2024, une étude montrait que leurs « codas », des séquences de clics, forment un système combinatoire riche, une sorte d'alphabet.",
        "En 2033, un hydrophone émet une coda inédite qui signifie, d'après les modèles, « nous sommes là ». Trois cachalots s'approchent et répondent. On ne sait toujours pas exactement ce qu'ils ont dit, mais ils ont répondu."
      ],
      before: ['2024', 'Découverte de l\'« alphabet » des codas'], after: ['2033', 'Première réponse à une phrase humaine'],
      people: 'Imaginé, à partir du projet réel CETI (Shane Gero, David Gruber et coll.)',
      kids: "Des chercheurs ont réussi à « parler » avec des baleines, et elles ont répondu !" },

    { id: 'e-lire', wing: 'esprit', year: 2041, kind: 'future', title: 'Le dernier adulte qui ne savait pas lire',
      lead: "L'analphabétisme est officiellement terminé. La dernière apprenante a 71 ans.",
      story: [
        "En 2026, environ 750 millions d'adultes ne savaient ni lire ni écrire. Des tuteurs gratuits, patients et parlant toutes les langues, ont permis à chacun d'apprendre à son rythme, souvent la nuit, souvent en secret.",
        "En 2041, une grand-mère du Niger lit à voix haute la première phrase d'une lettre de sa petite-fille. La vidéo fait le tour du monde."
      ],
      before: ['~750 millions', "d'adultes analphabètes au début des années 2020"], after: ['0', 'en 2041'],
      people: 'Imaginé',
      kids: "Tout le monde sur Terre sait maintenant lire." },

    { id: 'e-reves', wing: 'esprit', year: 2044, kind: 'future', title: 'La bibliothèque des rêves',
      lead: "On peut enregistrer ses rêves, et choisir de les partager.",
      story: [
        "En 2023, des chercheurs japonais reconstruisaient déjà des images vues par des volontaires à partir de leur activité cérébrale. En 2044, un bandeau souple permet de garder ses rêves en vidéo floue, aux couleurs étranges.",
        "Une loi mondiale fait des rêves la donnée la plus protégée qui soit. La Bibliothèque des rêves, ouverte à Lyon, ne contient que des rêves offerts volontairement."
      ],
      before: ['2023', 'Reconstruction d\'images vues, par IRM'], after: ['2044', 'Rêves enregistrés et partagés'],
      people: 'Imaginé, à partir des travaux réels de Yu Takagi et Shinji Nishimoto (2023)',
      kids: "On peut filmer ses rêves et les montrer à ses amis." },

    /* ---------------- COSMOS ---------------- */
    { id: 'k-curiosity', wing: 'cosmos', year: 2012, kind: 'real', title: 'Sept minutes de terreur',
      lead: "Une grue volante dépose un robot d'une tonne sur Mars.",
      story: [
        "Le 6 août 2012, le rover Curiosity se pose dans le cratère Gale. L'atterrissage dure sept minutes, sans contrôle humain possible : le signal met plus longtemps à arriver sur Terre.",
        "Curiosity découvre que le cratère abritait autrefois un lac d'eau douce : Mars a été, il y a des milliards d'années, habitable. ChemCam, l'un de ses instruments, est franco-américain."
      ],
      before: ['~7 min', "d'atterrissage en autonomie totale"], after: ['Lac ancien', 'Mars a été habitable'],
      people: 'NASA / JPL, CNES, IRAP (Toulouse)', source: 'NASA, 2012 ; Science, 2013',
      kids: "Un robot a atterri sur Mars et découvert qu'il y avait un lac autrefois." },

    { id: 'k-philae', wing: 'cosmos', year: 2014, kind: 'real', serendip: true, title: 'Atterrir sur une comète',
      lead: "Après dix ans de voyage, un petit robot rebondit deux fois sur une comète.",
      story: [
        "Le 12 novembre 2014, l'atterrisseur Philae, largué par la sonde européenne Rosetta, touche la comète 67P/Tchourioumov-Guérassimenko. Ses harpons ne se déclenchent pas : il rebondit deux fois et finit coincé à l'ombre d'une falaise.",
        "Il a quand même envoyé ses mesures avant de s'endormir. Personne n'avait jamais posé d'objet sur une comète."
      ],
      before: ['2004', 'Lancement de Rosetta'], after: ['~6,4 milliards de km', 'parcourus pour atteindre la comète'],
      people: 'ESA, CNES, DLR et des milliers d\'ingénieurs européens', source: 'ESA, 2014',
      kids: "Un petit robot européen s'est posé sur une comète, en faisant deux rebonds !" },

    { id: 'k-ligo', wing: 'cosmos', year: 2015, kind: 'real', fx: 'chirp', title: "Entendre l'espace-temps",
      lead: "Deux trous noirs fusionnent à plus d'un milliard d'années-lumière. Sur Terre, on entend le « chirp ».",
      story: [
        "Le 14 septembre 2015, les deux détecteurs LIGO enregistrent une vibration de l'espace-temps plus petite qu'un millième de la taille d'un proton. Elle vient de la fusion de deux trous noirs de 36 et 29 masses solaires.",
        "Einstein avait prédit ces ondes gravitationnelles en 1916, en pensant qu'on ne les détecterait jamais. Le signal dure 0,2 seconde. Nobel de physique 2017. La collaboration européenne Virgo, près de Pise, a participé à l'analyse."
      ],
      before: ['1916', 'Prédiction par Einstein'], after: ['2015', 'Première détection directe'],
      people: 'Rainer Weiss, Barry Barish, Kip Thorne (Nobel 2017), LIGO, Virgo', source: 'Physical Review Letters, février 2016',
      kids: "On a « entendu » deux trous noirs se rentrer dedans, très loin dans l'espace." },

    { id: 'k-falcon', wing: 'cosmos', year: 2015, kind: 'real', title: 'La fusée qui revient',
      lead: "Pour la première fois, le premier étage d'une fusée orbitale revient se poser debout.",
      story: [
        "Le 21 décembre 2015, après avoir envoyé onze satellites, le premier étage d'un Falcon 9 rallume ses moteurs et atterrit à Cap Canaveral.",
        "Réutiliser les lanceurs a fait chuter le coût d'accès à l'orbite. Cela a aussi ouvert un débat important : celui des constellations de satellites et de la lumière qu'elles ajoutent au ciel nocturne."
      ],
      before: ['Jetable', 'chaque fusée finissait à la mer'], after: ['Réutilisable', 'un étage posé, puis relancé'],
      people: 'SpaceX', source: 'Vol Falcon 9 Orbcomm-2, 21 décembre 2015',
      kids: "Une fusée est revenue se poser toute seule, comme dans les films." },

    { id: 'k-m87', wing: 'cosmos', year: 2019, kind: 'real', obj: 'blackhole', title: "Photographier l'invisible",
      lead: "Un télescope grand comme la Terre photographie l'ombre d'un trou noir.",
      story: [
        "Le 10 avril 2019, l'Event Horizon Telescope dévoile la première image d'un trou noir : M87*, au cœur d'une galaxie située à 55 millions d'années-lumière, 6,5 milliards de fois la masse du Soleil.",
        "Huit radiotélescopes répartis sur la planète, dont l'IRAM en Espagne, ont été synchronisés pour former un instrument virtuel de la taille de la Terre. Les données, trop lourdes pour Internet, ont voyagé en avion sur des disques durs."
      ],
      before: ['Théorie', 'personne n\'avait vu de trou noir'], after: ['Image', "l'ombre de M87* révélée"],
      people: 'Collaboration Event Horizon Telescope (plus de 200 chercheurs)', source: 'Astrophysical Journal Letters, avril 2019',
      kids: "On a pris la première photo d'un trou noir." },

    { id: 'k-jwst', wing: 'cosmos', year: 2021, kind: 'real', obj: 'jwst', title: 'Le miroir origami',
      lead: "Un miroir d'or de 6,5 mètres, plié pour tenir dans une fusée, qui se déploie à 1,5 million de km.",
      story: [
        "Le 25 décembre 2021, Ariane 5 lance le télescope spatial James-Webb depuis Kourou, en Guyane. Pendant un mois, il se déplie comme un origami : bouclier thermique, puis 18 segments de miroir hexagonaux.",
        "Il observe des galaxies formées quelques centaines de millions d'années après le Big Bang, et l'atmosphère de planètes autour d'autres étoiles. Le lancement a été si précis qu'il lui reste du carburant pour bien plus longtemps que prévu."
      ],
      before: ['2,4 m', 'miroir de Hubble'], after: ['6,5 m', 'miroir de James-Webb'],
      people: 'NASA, ESA, ASC, Arianespace', source: 'NASA / ESA, 2021-2022',
      kids: "Un télescope géant s'est déplié dans l'espace comme un origami." },

    { id: 'k-dart', wing: 'cosmos', year: 2022, kind: 'real', fx: 'dart', title: 'Pousser un astéroïde',
      lead: "Pour la première fois, l'Humanité change la trajectoire d'un corps céleste.",
      story: [
        "Le 26 septembre 2022, la sonde DART percute volontairement Dimorphos, petite lune d'un astéroïde, à plus de 22 000 km/h. Objectif : vérifier qu'on peut dévier un astéroïde menaçant.",
        "Résultat : l'orbite de Dimorphos raccourcit de 32 minutes, bien plus que le minimum espéré. La mission européenne Hera part en 2024 pour inspecter le cratère."
      ],
      before: ['11 h 55', "durée d'une orbite de Dimorphos"], after: ['11 h 23', 'après l\'impact'],
      people: 'NASA, Johns Hopkins APL ; ESA (mission Hera)', source: 'Nature, mars 2023',
      kids: "On a poussé un astéroïde avec une sonde pour apprendre à protéger la Terre." },

    { id: 'k-vie', wing: 'cosmos', year: 2037, kind: 'future', title: 'Nous ne sommes pas seuls (en tout petit)',
      lead: "Dans les geysers d'Encelade, une sonde détecte des cellules. Simples, mais vivantes.",
      story: [
        "Encelade, petite lune glacée de Saturne, crache dans l'espace l'eau de son océan souterrain. En 2037, une sonde traverse un panache et capture des microstructures qui se divisent dans son incubateur.",
        "Leur chimie n'est pas la nôtre : pas d'ADN, une autre molécule. La vie est apparue au moins deux fois dans le Système solaire. Le monde entier a regardé, en direct, une cellule se diviser."
      ],
      before: ['2005', 'Cassini découvre les geysers d\'Encelade'], after: ['2037', 'Vie microbienne détectée'],
      people: 'Imaginé, à partir des découvertes réelles de la mission Cassini',
      kids: "On a trouvé de minuscules êtres vivants sur une lune de Saturne !" },

    { id: 'k-lentille', wing: 'cosmos', year: 2040, kind: 'future', title: 'Le Soleil comme télescope',
      lead: "Le premier portrait d'une autre Terre : des océans, des continents, des nuages.",
      story: [
        "La gravité du Soleil courbe la lumière comme une loupe géante. Pour en profiter, il faut se placer à plus de 550 fois la distance Terre-Soleil. Une sonde à voile solaire y arrive en 2040.",
        "Elle photographie une exoplanète à des années-lumière : une image de 25 × 25 pixels, sur laquelle on distingue un océan et la ligne d'une côte. On l'a imprimée dans tous les manuels scolaires."
      ],
      before: ['1 pixel', 'pour une exoplanète en 2026'], after: ['25 × 25', 'pixels : on voit des continents'],
      people: "Imaginé, à partir d'études réelles de mission vers la lentille gravitationnelle solaire",
      kids: "On a pris la première vraie photo d'une planète d'une autre étoile." },

    { id: 'k-starshot', wing: 'cosmos', year: 2046, kind: 'future', obj: 'sail', title: 'Mille voiles vers Proxima',
      lead: "Des voiles de quelques grammes, poussées par la lumière, partent vers l'étoile la plus proche.",
      story: [
        "Proposé dès 2016, le projet consistait à propulser au laser de minuscules sondes jusqu'à 20 % de la vitesse de la lumière. En 2046, un millier de voiles s'élancent.",
        "Elles arriveront dans une vingtaine d'années. Les enfants qui les regardent partir seront adultes quand la première photo d'une autre étoile, vue de près, arrivera."
      ],
      before: ['47 ans', 'pour que Voyager 1 dépasse 160 unités astronomiques'], after: ['~20 ans', 'pour rejoindre Proxima du Centaure'],
      people: 'Imaginé, à partir du concept réel Breakthrough Starshot (2016)',
      kids: "De toutes petites voiles poussées par la lumière partent vers une autre étoile." },

    /* ---------------- LIENS ---------------- */
    { id: 'l-cdph', wing: 'liens', year: 2006, kind: 'real', title: 'Rien sur nous sans nous',
      lead: "L'ONU adopte la Convention relative aux droits des personnes handicapées.",
      story: [
        "Le 13 décembre 2006, l'Assemblée générale des Nations unies adopte la Convention relative aux droits des personnes handicapées. Elle a été négociée avec les personnes concernées, selon leur devise : « Rien sur nous sans nous ».",
        "Plus de 190 États l'ont ratifiée. C'est pour elle que ce musée est conçu pour être accessible : au clavier, au lecteur d'écran, sans animations si vous le souhaitez."
      ],
      before: ['2006', 'Pas de traité universel sur le handicap'], after: ['> 190', 'États parties'],
      people: 'Mouvements des personnes handicapées, Assemblée générale des Nations unies', source: 'ONU, résolution 61/106',
      kids: "Le monde a écrit les droits des personnes handicapées, avec elles." },

    { id: 'l-mpesa', wing: 'liens', year: 2007, kind: 'real', title: 'La banque dans un SMS',
      lead: "Au Kenya, envoyer de l'argent devient aussi simple qu'envoyer un message.",
      story: [
        "En mars 2007, Safaricom lance M-Pesa au Kenya : un service pour déposer, envoyer et recevoir de l'argent avec un simple téléphone portable, sans compte bancaire.",
        "Une étude publiée dans Science en 2016 estime que M-Pesa a sorti environ 2 % des foyers kényans de l'extrême pauvreté, en particulier des foyers dirigés par des femmes."
      ],
      before: ['Pas de banque', 'pour la majorité des Kényans en 2006'], after: ['~2 %', 'des foyers sortis de l\'extrême pauvreté'],
      people: 'Safaricom, Vodafone, agents M-Pesa', source: 'Suri & Jack, Science, 2016',
      kids: "Au Kenya, on peut payer et envoyer de l'argent avec un simple téléphone." },

    { id: 'l-odd', wing: 'liens', year: 2015, kind: 'real', title: '17 objectifs pour 193 pays',
      lead: "Une feuille de route commune pour éradiquer la pauvreté et protéger la planète d'ici 2030.",
      story: [
        "Le 25 septembre 2015, les 193 États membres de l'ONU adoptent les Objectifs de développement durable : faim zéro, éducation de qualité, égalité entre les sexes, eau propre, énergie propre…",
        "Beaucoup ne seront pas atteints à temps. Mais ils ont donné une grille de mesure commune, et c'est souvent ce qui manque pour avancer."
      ],
      before: ['8', 'Objectifs du Millénaire (2000-2015)'], after: ['17', 'Objectifs de développement durable'],
      people: 'Assemblée générale des Nations unies', source: 'ONU, résolution 70/1',
      kids: "Tous les pays ont écrit ensemble 17 objectifs pour un monde meilleur." },

    { id: 'l-pauvrete', wing: 'liens', year: 2019, kind: 'real', title: 'La grande pauvreté divisée par deux',
      lead: "En moins de quinze ans, la part de l'Humanité vivant dans l'extrême pauvreté a été divisée par deux.",
      story: [
        "Vers 2006, environ une personne sur cinq vivait avec moins de 2,15 dollars par jour (en parité de pouvoir d'achat). En 2019, c'était moins d'une sur dix, d'après la Banque mondiale.",
        "Le Covid a fait reculer cette courbe en 2020, pour la première fois depuis une génération. Elle reste l'un des progrès les plus massifs, et les plus ignorés, de l'histoire."
      ],
      before: ['~1 sur 5', 'vers 2006'], after: ['< 1 sur 10', 'en 2019'],
      people: 'Des centaines de millions de familles', source: 'Banque mondiale, Poverty and Inequality Platform (valeurs arrondies)',
      kids: "Beaucoup moins de gens sont très pauvres qu'il y a vingt ans." },

    { id: 'l-polio', wing: 'liens', year: 2020, kind: 'real', title: "L'Afrique libérée de la polio",
      lead: "Le continent est certifié libre de poliovirus sauvage, grâce à des millions de vaccinateurs.",
      story: [
        "Le 25 août 2020, la Commission régionale de certification déclare l'Afrique libre de poliovirus sauvage. En 1996, la maladie y paralysait encore environ 75 000 enfants par an.",
        "Ce sont surtout des vaccinatrices et vaccinateurs locaux, à pied, à moto ou en pirogue, qui ont atteint les villages les plus isolés, parfois en zone de conflit."
      ],
      before: ['~75 000', 'enfants paralysés par an en Afrique (1996)'], after: ['0', 'cas de virus sauvage certifié'],
      people: "Initiative mondiale pour l'éradication de la poliomyélite, vaccinateurs locaux", source: 'OMS, 25 août 2020',
      kids: "Grâce aux vaccins, une maladie qui paralysait les enfants a disparu d'Afrique." },

    { id: 'l-villes', wing: 'liens', year: 2035, kind: 'future', title: 'Les villes qui poussent',
      lead: "On ne construit plus les maisons : on les fait pousser, en bois vivant et en mycélium.",
      story: [
        "Les premiers quartiers cultivés apparaissent à Rotterdam et à Nairobi. Les murs de mycélium se réparent seuls quand ils se fissurent, les charpentes de bois vivant grossissent chaque année.",
        "Une maison pousse en dix-huit mois. Les habitants participent à sa croissance, et un nouveau métier naît : jardinier d'immeuble."
      ],
      before: ['~8 %', 'des émissions mondiales dues au ciment'], after: ['Vivantes', 'des maisons qui se réparent seules'],
      people: 'Imaginé',
      kids: "Les maisons poussent comme des arbres et se réparent toutes seules." },

    { id: 'l-faim', wing: 'liens', year: 2039, kind: 'future', title: 'La première génération sans faim',
      lead: "Des protéines fabriquées avec de l'air, de l'eau et de l'électricité solaire.",
      story: [
        "En 2024, une entreprise finlandaise ouvrait déjà une usine produisant une protéine à partir de microbes nourris de CO₂ et d'hydrogène. En 2039, ces fermes de précision tiennent dans un conteneur et alimentent un village entier.",
        "Les enfants nés cette année-là sont la première génération dont aucun ne connaîtra la famine. On a rendu à la nature une partie des terres cultivées."
      ],
      before: ['~730 millions', 'de personnes sous-alimentées (début des années 2020)'], after: ['0', 'famine depuis 2039'],
      people: 'Imaginé, à partir de technologies réelles de fermentation de précision',
      kids: "Plus personne n'a faim : on fabrique de la nourriture avec de l'air et du soleil." },

    { id: 'l-generations', wing: 'liens', year: 2043, kind: 'future', title: 'La voix des générations futures',
      lead: "À l'Assemblée mondiale, des sièges sont réservés à ceux qui ne sont pas encore nés.",
      story: [
        "En 2015, le pays de Galles créait déjà par une loi un commissaire aux générations futures. En 2043, l'idée devient mondiale : une chambre tirée au sort parmi les moins de 25 ans doit valider toute décision engageant le siècle suivant.",
        "Sa première décision : déclarer le ciel nocturne patrimoine commun de l'Humanité."
      ],
      before: ['2015', 'Loi galloise sur le bien-être des générations futures'], after: ['2043', 'Une chambre pour les générations futures'],
      people: 'Imaginé, à partir du Well-being of Future Generations (Wales) Act 2015, réel',
      kids: "Les décisions importantes doivent maintenant penser aux enfants qui ne sont pas encore nés." },

    { id: 'l-musee', wing: 'liens', year: 2046, kind: 'future', fragment: 5, title: 'Ce musée',
      lead: "En 2046, on retrouve un vieux site web conçu en une seule nuit par des étudiants. Il avait tout prédit, ou presque.",
      story: [
        "Personne ne sait vraiment comment les Nuitudiants de 2026 connaissaient ces découvertes. La légende raconte qu'ils avaient saisi n'importe quoi dans le prompt d'une obscure IA.",
        "Ce qui est sûr, c'est que beaucoup de visiteurs de ce musée ont ensuite choisi un métier pour qu'une de ces vitrines devienne réelle. Peut-être vous."
      ],
      before: ['3 déc. 2026, 16 h 39', 'Début de la Nuit de l\'Info'], after: ['4 déc. 2026, 8 h 01', 'Le musée est ouvert'],
      people: 'Les Nuitudiants, c\'est-à-dire vous',
      kids: "Ce musée a été construit en une seule nuit par des étudiants. Et le futur, c'est vous qui allez le construire." },

    /* ---------------- MATIERE ---------------- */
    { id: 'm-graphene', wing: 'matiere', year: 2010, kind: 'real', serendip: true, obj: 'graphene', title: 'Un ruban adhésif et un prix Nobel',
      lead: "Un vendredi soir, deux physiciens isolent le matériau le plus fin du monde avec du scotch.",
      story: [
        "Andre Geim et Konstantin Novoselov organisaient des « expériences du vendredi soir », des essais un peu fous hors de leurs recherches. En 2004, ils arrachent des couches de graphite avec du ruban adhésif jusqu'à obtenir une seule couche d'atomes : le graphène.",
        "Plus résistant que l'acier, excellent conducteur, transparent : le matériau leur vaut le prix Nobel de physique en 2010, six ans seulement après la découverte."
      ],
      before: ['1 ruban', 'adhésif de bureau'], after: ['1 atome', "d'épaisseur"],
      people: 'Andre Geim, Konstantin Novoselov (Nobel 2010)', source: 'Science, 2004 ; Comité Nobel, 2010',
      kids: "Deux savants ont fabriqué le matériau le plus fin du monde avec du scotch !" },

    { id: 'm-higgs', wing: 'matiere', year: 2012, kind: 'real', title: 'La particule qui donne la masse',
      lead: "Quarante-huit ans après sa prédiction, le boson de Higgs apparaît dans un anneau de 27 km.",
      story: [
        "Le 4 juillet 2012, au CERN près de Genève, les expériences ATLAS et CMS annoncent la découverte d'une nouvelle particule de 125 GeV : le boson de Higgs, prédit en 1964.",
        "Dans l'amphithéâtre, Peter Higgs, 83 ans, essuie une larme. Nobel de physique 2013 avec François Englert."
      ],
      before: ['1964', 'Prédiction théorique'], after: ['2012', 'Découverte au LHC'],
      people: 'Peter Higgs, François Englert (Nobel 2013), plus de 6 000 chercheurs du CERN', source: 'Physics Letters B, 2012',
      kids: "Des milliers de savants ont trouvé une particule minuscule qui explique pourquoi les choses ont un poids." },

    { id: 'm-batteries', wing: 'matiere', year: 2019, kind: 'real', title: 'La batterie qui a tout changé',
      lead: "Le prix des batteries lithium-ion a été divisé par environ dix en une décennie.",
      story: [
        "En 2019, John Goodenough (97 ans, le plus âgé des lauréats Nobel), Stanley Whittingham et Akira Yoshino reçoivent le prix Nobel de chimie pour la batterie lithium-ion.",
        "Entre 2010 et 2024, le prix d'un kilowattheure de batterie est passé d'environ 1 200 dollars à environ 115 dollars, ce qui a rendu possibles les voitures électriques et le stockage de l'énergie solaire."
      ],
      before: ['~1 200 $/kWh', 'en 2010'], after: ['~115 $/kWh', 'en 2024'],
      people: 'John Goodenough, Stanley Whittingham, Akira Yoshino (Nobel 2019)', source: 'Comité Nobel, 2019 ; BloombergNEF (valeurs arrondies)',
      kids: "Les piles rechargeables sont devenues dix fois moins chères." },

    { id: 'm-nif', wing: 'matiere', year: 2022, kind: 'real', title: 'Allumer une étoile',
      lead: "Pour la première fois, une réaction de fusion produit plus d'énergie que celle apportée par les lasers.",
      story: [
        "Le 5 décembre 2022, au National Ignition Facility (Californie), 192 lasers concentrent 2,05 mégajoules sur une capsule plus petite qu'un grain de poivre. La fusion produit 3,15 mégajoules : c'est l'ignition.",
        "On est encore loin d'une centrale : il faut bien plus d'énergie pour alimenter les lasers eux-mêmes. Mais un seuil symbolique, recherché depuis soixante ans, était franchi."
      ],
      before: ['2,05 MJ', 'apportés par les lasers'], after: ['3,15 MJ', 'produits par la fusion'],
      people: 'Lawrence Livermore National Laboratory', source: 'LLNL, décembre 2022 ; Physical Review Letters, 2024',
      kids: "On a allumé une toute petite étoile dans un laboratoire." },

    { id: 'm-west', wing: 'matiere', year: 2025, kind: 'real', obj: 'tokamak', title: '22 minutes de plasma',
      lead: "En France, le tokamak WEST maintient un plasma à 50 millions de degrés pendant 1 337 secondes.",
      story: [
        "En février 2025, au CEA de Cadarache, le tokamak WEST bat le record mondial de durée pour ce type de machine : 1 337 secondes, soit plus de 22 minutes, avec un plasma d'environ 50 millions de degrés.",
        "Tenir longtemps est aussi important que chauffer fort : une future centrale devra fonctionner en continu. Juste à côté, le chantier international ITER se poursuit."
      ],
      before: ['1 066 s', 'précédent record (EAST, Chine, janvier 2025)'], after: ['1 337 s', 'soit plus de 22 minutes'],
      people: 'CEA, Institut de recherche sur la fusion par confinement magnétique', source: 'CEA, février 2025',
      kids: "En France, une machine a gardé un « mini-soleil » allumé pendant 22 minutes." },

    { id: 'm-mine', wing: 'matiere', year: 2033, kind: 'future', title: 'La décharge devient une mine',
      lead: "Un tri atome par atome transforme les montagnes de déchets en réserves de métaux.",
      story: [
        "Les « séparateurs à plasma » vaporisent les déchets et trient chaque élément chimique par sa masse, comme un spectromètre géant. Une tonne de vieux téléphones contient plus d'or qu'une tonne de minerai.",
        "En 2033, la première décharge européenne fermée devient officiellement une mine. On n'extrait plus de cuivre neuf en Europe depuis 2040."
      ],
      before: ['~22 %', 'des déchets électroniques recyclés (début des années 2020)'], after: ['> 95 %', 'des éléments récupérés'],
      people: 'Imaginé',
      kids: "On récupère tous les métaux des vieilles poubelles pour fabriquer de nouvelles choses." },

    { id: 'm-supra', wing: 'matiere', year: 2037, kind: 'future', serendip: true, title: 'Le supraconducteur de cuisine',
      lead: "Un matériau qui conduit l'électricité sans aucune perte à température ambiante, trouvé par accident.",
      story: [
        "En 2023, l'annonce du LK-99 avait enflammé Internet avant d'être réfutée en quelques semaines. Quatorze ans plus tard, une stagiaire de Dakar se trompe de four et cuit un échantillon deux fois trop longtemps. Le lendemain, un aimant flotte au-dessus.",
        "Cette fois, cent laboratoires le reproduisent en un mois. Les lignes électriques ne perdent plus rien, les IRM deviennent portables, les trains lévitent."
      ],
      before: ['≈ −135 °C', 'record des supraconducteurs à pression ambiante (cuprates)'], after: ['+21 °C', 'supraconductivité dans une cuisine'],
      people: 'Imaginé',
      kids: "Par accident, une chercheuse a inventé un matériau qui fait flotter les aimants et ne gaspille pas d'électricité." },

    { id: 'm-fusion', wing: 'matiere', year: 2041, kind: 'future', title: 'La fusion branchée au réseau',
      lead: "Une centrale à fusion envoie, pour la première fois, de l'électricité dans les prises d'une ville.",
      story: [
        "Après ITER, après les records de WEST et des machines chinoises, une centrale de démonstration produit en continu plus d'électricité qu'elle n'en consomme.",
        "Le soir de la mise en service, la ville voisine éteint tout pendant une minute puis rallume ses lumières sur l'électricité d'une étoile artificielle."
      ],
      before: ['22 min', 'de plasma en 2025'], after: ['24 h / 24', 'en production'],
      people: 'Imaginé',
      kids: "Une ville est éclairée par l'énergie d'une petite étoile artificielle." },

    { id: 'm-programmable', wing: 'matiere', year: 2045, kind: 'future', title: 'La matière programmable',
      lead: "Des milliards de micro-grains qui s'assemblent : une chaise devient un lit, un jouet devient un vélo.",
      story: [
        "Chaque grain fait la taille d'un grain de sable, avec un aimant et une minuscule puce. Ensemble, ils prennent la forme qu'on leur décrit, à voix haute ou par un dessin.",
        "Les enfants de 2045 ne demandent plus un nouveau jouet, ils demandent une nouvelle forme. Les sculpteurs, eux, ont inventé un art qui bouge."
      ],
      before: ['1 objet', '= 1 fonction'], after: ['1 matière', '= toutes les formes'],
      people: 'Imaginé',
      kids: "Un sable magique peut se transformer en chaise, en lit ou en vélo." }
  ];

  /* La Réserve : salle secrète des « échecs magnifiques » */
  const reserve = [
    { year: 2006, kind: 'real', title: 'Pluton déclassée',
      text: "Le 24 août 2006, l'Union astronomique internationale retire à Pluton son statut de planète. La science a su changer d'avis publiquement, et la Terre entière s'est passionnée pour une définition." },
    { year: 2011, kind: 'real', title: 'Les neutrinos plus rapides que la lumière',
      text: "En 2011, l'expérience OPERA mesure des neutrinos qui semblent dépasser la vitesse de la lumière. L'équipe publie en demandant de l'aide pour trouver l'erreur. C'était un câble de fibre optique mal branché." },
    { year: 2013, kind: 'real', title: 'Les lunettes trop curieuses',
      text: "Les Google Glass promettaient la réalité augmentée pour tous. Le public les a rejetées, notamment pour leur caméra discrète. On a appris que la vie privée de ceux d'en face compte autant que celle de l'utilisateur." },
    { year: 2023, kind: 'real', title: 'LK-99',
      text: "En juillet 2023, un supraconducteur à température ambiante est annoncé. En quelques semaines, des laboratoires du monde entier, et même des passionnés en direct, le reproduisent et le réfutent. Un échec, oui, mais la preuve d'une science ouverte et rapide." },
    { year: 2031, kind: 'future', title: 'Le ciel publicitaire refusé',
      text: "Un projet de satellites capables d'afficher des logos dans le ciel nocturne est abandonné après une mobilisation mondiale. La nuit étoilée devient un bien commun. Ce soir encore, vous pouvez la regarder." },
    { year: 2038, kind: 'future', title: "L'oubli consenti",
      text: "Après des années d'archivage total, l'Humanité invente le droit d'être oublié pour de vrai : vos données s'effacent d'elles-mêmes, comme les souvenirs. Ce musée aussi, si vous ne le visitez pas…" }
  ];

  const tours = [
    { id: 'essentiel', name: "L'essentiel", minutes: 8, desc: "Huit œuvres, de 2006 à 2046, pour ressentir tout le chemin parcouru.",
      stops: ['c-ips', 'm-graphene', 'c-crispr', 'k-ligo', 't-solaire', 'e-alphafold', 't-keeling', 'k-starshot', 'l-musee'] },
    { id: 'hasards', name: 'Les hasards heureux', minutes: 6, desc: "Erreurs de four, ruban adhésif, rebonds sur une comète : quand l'accident devient découverte.",
      stops: ['m-graphene', 't-ideonella', 'k-philae', 'c-arnm', 'm-supra'] },
    { id: 'france', name: 'Fabriqué près de chez vous', minutes: 7, desc: "Les réussites où la France et l'Europe ont joué un rôle clé.",
      stops: ['t-paris', 'c-crispr', 'k-philae', 'c-marche', 'k-jwst', 'm-west'] },
    { id: 'enfants', name: 'Pour les petits explorateurs', minutes: 6, kids: true, desc: "Des phrases courtes, des robots, des baleines et des étoiles.",
      stops: ['k-curiosity', 't-ideonella', 'k-m87', 'e-baleines', 'c-dents', 'l-faim', 'l-musee'] }
  ];

  /* Séries de données pour « Le chemin parcouru » (valeurs réelles arrondies, puis projections imaginées) */
  const series = [
    { id: 'genome', title: "Le séquençage d'un génome est devenu environ 28 000 fois moins cher",
      unit: '$ par génome', log: true, fmt: 'money',
      real: [[2006, 14e6], [2007, 9e6], [2008, 3e6], [2009, 1.5e5], [2010, 4.6e4], [2011, 1.9e4], [2012, 7.7e3], [2013, 5.8e3], [2014, 4.9e3], [2015, 1.4e3], [2017, 1.1e3], [2019, 950], [2021, 650], [2023, 500]],
      proj: [[2023, 500], [2030, 100], [2036, 20], [2046, 1]],
      source: "NHGRI, coût du séquençage d'un génome humain (valeurs arrondies)" },
    { id: 'solaire', title: "Le prix d'un module solaire a été divisé par plus de 30",
      unit: '$ par watt', log: true, fmt: 'dec',
      real: [[2008, 4], [2010, 2], [2012, 0.8], [2014, 0.6], [2016, 0.4], [2018, 0.3], [2020, 0.2], [2022, 0.25], [2023, 0.15], [2024, 0.11]],
      proj: [[2024, 0.11], [2032, 0.06], [2046, 0.02]],
      source: 'IRENA, BloombergNEF (moyennes mondiales arrondies)' },
    { id: 'internet', title: "Deux humains sur trois sont désormais connectés à Internet",
      unit: '% de la population mondiale', log: false, fmt: 'pct', max: 100,
      real: [[2006, 18], [2008, 23], [2010, 29], [2012, 35], [2015, 40], [2017, 46], [2019, 54], [2021, 63], [2023, 67], [2024, 68]],
      proj: [[2024, 68], [2032, 88], [2040, 100], [2046, 100]],
      source: 'UIT (ITU), Facts and Figures (valeurs arrondies)' },
    { id: 'vie', title: "L'espérance de vie mondiale a gagné environ quatre ans, malgré le Covid",
      unit: 'années, à la naissance', log: false, fmt: 'yr', min: 60, max: 84,
      real: [[2006, 69.1], [2010, 70.2], [2015, 71.8], [2019, 72.8], [2021, 71.0], [2023, 73.2]],
      proj: [[2023, 73.2], [2035, 76.5], [2046, 80]],
      source: 'ONU, World Population Prospects 2024 (valeurs arrondies)' },
    { id: 'pauvrete', title: "La part de l'Humanité en extrême pauvreté a été divisée par deux",
      unit: '% sous 2,15 $ par jour (PPA)', log: false, fmt: 'pct', max: 20,
      real: [[2006, 19], [2008, 17.5], [2010, 15.5], [2013, 12], [2015, 10.5], [2017, 9.6], [2019, 8.9], [2020, 9.7], [2022, 9]],
      proj: [[2022, 9], [2030, 5], [2038, 1], [2046, 0]],
      source: 'Banque mondiale, Poverty and Inequality Platform (valeurs arrondies)' },
    { id: 'batteries', title: "Le prix d'une batterie a été divisé par dix en quatorze ans",
      unit: '$ par kWh (pack lithium-ion)', log: true, fmt: 'money',
      real: [[2010, 1200], [2013, 680], [2015, 380], [2018, 180], [2020, 140], [2022, 150], [2023, 139], [2024, 115]],
      proj: [[2024, 115], [2032, 60], [2046, 25]],
      source: 'BloombergNEF, Battery Price Survey (valeurs arrondies)' }
  ];

  /* Courbe de Keeling (Mauna Loa, moyennes annuelles réelles arrondies) puis futur imaginé */
  const keeling = {
    real: [[2006, 381.9], [2008, 385.6], [2010, 389.9], [2012, 393.9], [2014, 397.2], [2016, 404.4], [2018, 408.7], [2020, 414.2], [2022, 418.6], [2024, 424.6]],
    proj: [[2024, 424.6], [2028, 432], [2032, 438], [2036, 443], [2040, 445.5], [2041, 445.6], [2042, 445.1], [2044, 443.2], [2046, 440.4]],
    source: 'NOAA, Mauna Loa (moyennes annuelles) jusqu\'en 2024'
  };

  const letter = [
    "Si vous lisez ceci, c'est que vous avez retrouvé les sept fragments. Bravo. Vous vous souvenez mieux que nous.",
    "Je vous écris depuis 2046. Tout n'a pas été facile : il y a eu des étés terribles, des erreurs, des renoncements. Mais il y a eu aussi des nuits comme la vôtre, où des gens qui ne se connaissaient pas ont décidé de construire quelque chose ensemble.",
    "Aucune des vitrines de ce musée n'est arrivée toute seule. Derrière chaque « première fois », il y a quelqu'un qui a été têtu, curieux, ou simplement présent au bon moment.",
    "Alors voici le seul secret que je peux vous donner sur l'avenir : il n'est pas encore écrit. Il est à construire.",
    "À bientôt. — Vous-même, vingt ans plus tard."
  ];

  return { wings, exhibits: E, reserve, tours, series, keeling, letter };
})();
