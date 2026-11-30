/* =========================================================
   Leçon : le théorème de Pythagore 
   Formules : entre $...$ (dans le texte) ou $$...$$ (centrées).
   ========================================================= */

// Figure interactive : triangle rectangle en A, on déplace B et C.
function figurePythagore(board) {
  var A = board.create("point", [0, 0], { name: "A", fixed: true, color: "#1d2433", size: 3, label: { fontSize: 18 } });
  var axeX = board.create("line", [[0, 0], [1, 0]], { visible: false });
  var axeY = board.create("line", [[0, 0], [0, 1]], { visible: false });
  var B = board.create("glider", [4, 0, axeX], { name: "B", color: "#2f5bd3", size: 6, label: { fontSize: 18 } });
  var C = board.create("glider", [0, 3, axeY], { name: "C", color: "#2f5bd3", size: 6, label: { fontSize: 18 } });
  // Empêche B et C de passer de l'autre côté de A
  B.on("drag", function () { if (B.X() < 0.5) B.moveTo([0.5, 0]); if (B.X() > 5) B.moveTo([5, 0]); });
  C.on("drag", function () { if (C.Y() < 0.5) C.moveTo([0, 0.5]); if (C.Y() > 5) C.moveTo([0, 5]); });
  var b = function () { return B.X(); }, c = function () { return C.Y(); };

  board.create("polygon", [A, B, C], { fillColor: "#ffd166", fillOpacity: 0.5, borders: { strokeColor: "#1d2433", strokeWidth: 2 }, vertices: { visible: false } });
  board.create("angle", [B, A, C], { type: "square", radius: 0.5, withLabel: false, fillOpacity: 0.2 });

  var invisible = { visible: false, withLabel: false };
  function carre(p1, p2, p3, p4, couleur) {
    board.create("polygon", [p1, p2, p3, p4], { fillColor: couleur, fillOpacity: 0.25, borders: { strokeColor: couleur, strokeWidth: 1.5 }, vertices: invisible });
  }
  // Carré sur [AB] (en bas), sur [AC] (à gauche), sur [BC] (à l'extérieur)
  carre(A, B, board.create("point", [b, function () { return -b(); }], invisible), board.create("point", [0, function () { return -b(); }], invisible), "#2f5bd3");
  carre(A, C, board.create("point", [function () { return -c(); }, c], invisible), board.create("point", [function () { return -c(); }, 0], invisible), "#1f7a4d");
  carre(B, C, board.create("point", [function () { return c(); }, function () { return c() + b(); }], invisible),
              board.create("point", [function () { return b() + c(); }, function () { return b(); }], invisible), "#b5470b");

  var f = function (x) { return x.toFixed(1).replace(".", ","); };
  board.create("text", [-5.2, -6.6, function () {
    var bc = Math.sqrt(b() * b() + c() * c());
    return "AB = " + f(b()) + "   AC = " + f(c()) + "   BC = " + f(bc) + "<br>" +
      "AB² + AC² = " + f(b() * b()) + " + " + f(c() * c()) + " = <b>" + f(b() * b() + c() * c()) + "</b>" +
      "   et   BC² = <b>" + f(bc * bc) + "</b>";
  }], { fontSize: 17, cssStyle: "font-family: system-ui, sans-serif;" });
}

var T = Figures.triangle; // raccourci pour dessiner un triangle

definirLecon({
  titre: "Le théorème de Pythagore",
  objectif: "Calculer une longueur dans un triangle rectangle, et savoir si un triangle est rectangle ou non.",

  // ======================= COURS =======================
  cours: [
    { type: "titre", texte: "1. Vocabulaire du triangle rectangle" },
    { type: "definition", titre: "Hypoténuse",
      html: "Dans un triangle rectangle, l'<b>hypoténuse</b> est le côté <b>opposé à l'angle droit</b>. Les deux autres côtés sont les <b>côtés de l'angle droit</b>.",
      figure: T({ sommets: { A: [0, 0], B: [6, 0], C: [0, 4] }, angleDroit: "A", surligne: "BC",
        cotes: { BC: "hypoténuse", AB: "côté de l'angle droit", AC: "côté" }, hauteur: 280,
        legende: "Le triangle ABC est rectangle en A : son hypoténuse est [BC]." }) },
    { type: "remarque", html: "L'hypoténuse est toujours le <b>plus long</b> des trois côtés. Pour la trouver : on repère l'angle droit, et on prend le côté « en face »." },

    { type: "titre", texte: "2. Le théorème de Pythagore" },
    { type: "propriete", html: "Si un triangle $ABC$ est rectangle en $A$, alors le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés :$$BC^2 = AB^2 + AC^2$$" },
    { type: "figure", cadre: [-5.5, 9.5, 9.5, -7.6], hauteur: 540, construire: figurePythagore,
      legende: "Déplace les points B et C : l'aire du grand carré reste toujours égale à la somme des aires des deux petits." },
    { type: "remarque", html: "On utilise le théorème de Pythagore pour <b>calculer une longueur</b> dans un triangle rectangle quand on connaît les deux autres." },

    { type: "titre", texte: "3. Calculer la longueur de l'hypoténuse" },
    { type: "etapes", titre: "Exemple rédigé",
      html: "Le triangle $ABC$ est rectangle en $A$, avec $AB = 3$ cm et $AC = 4$ cm. Calculer $BC$.",
      figure: T({ sommets: { A: [0, 0], B: [3, 0], C: [0, 4] }, angleDroit: "A", cotes: { AB: "3 cm", AC: "4 cm", BC: "?" } }),
      etapes: [
        "Le triangle $ABC$ est rectangle en $A$, donc d'après le théorème de Pythagore :",
        "$BC^2 = AB^2 + AC^2$",
        "$BC^2 = 3^2 + 4^2 = 9 + 16 = 25$",
        "$BC = \\sqrt{25} = 5$ cm"
      ] },

    { type: "titre", texte: "4. Calculer la longueur d'un côté de l'angle droit" },
    { type: "etapes", titre: "Exemple rédigé",
      html: "Le triangle $ABC$ est rectangle en $A$, avec $BC = 10$ cm et $AB = 6$ cm. Calculer $AC$.",
      figure: T({ sommets: { A: [0, 0], B: [6, 0], C: [0, 8] }, angleDroit: "A", cotes: { AB: "6 cm", BC: "10 cm", AC: "?" } }),
      etapes: [
        "Le triangle $ABC$ est rectangle en $A$, donc d'après le théorème de Pythagore :",
        "$BC^2 = AB^2 + AC^2$",
        "$10^2 = 6^2 + AC^2$, donc $100 = 36 + AC^2$",
        "$AC^2 = 100 - 36 = 64$",
        "$AC = \\sqrt{64} = 8$ cm"
      ] },
    { type: "remarque", html: "Quand la racine carrée ne « tombe pas juste », on donne une valeur <b>arrondie</b> avec la calculatrice. Par exemple $\\sqrt{74} \\approx 8{,}6$ (arrondi au dixième)." },

    { type: "titre", texte: "5. Montrer qu'un triangle est rectangle (la réciproque)" },
    { type: "propriete", titre: "Réciproque du théorème de Pythagore",
      html: "Dans un triangle $ABC$, si $BC^2 = AB^2 + AC^2$, alors le triangle est rectangle en $A$." },
    { type: "etapes", titre: "Exemple rédigé",
      html: "Le triangle $EFG$ a pour côtés $EF = 12$ cm, $EG = 5$ cm et $FG = 13$ cm. Est-il rectangle ?",
      figure: T({ sommets: { E: [0, 0], F: [12, 0], G: [0, 5] }, cotes: { EF: "12 cm", EG: "5 cm", FG: "13 cm" } }),
      etapes: [
        "Le plus long côté est $[FG]$. On calcule séparément :",
        "D'une part : $FG^2 = 13^2 = 169$",
        "D'autre part : $EF^2 + EG^2 = 12^2 + 5^2 = 144 + 25 = 169$",
        "On a $FG^2 = EF^2 + EG^2$, donc d'après la réciproque du théorème de Pythagore, le triangle $EFG$ est rectangle en $E$."
      ] },

    { type: "titre", texte: "6. Montrer qu'un triangle n'est pas rectangle" },
    { type: "propriete", html: "Dans un triangle $ABC$ où $[BC]$ est le plus long côté, si $BC^2 \\neq AB^2 + AC^2$, alors le triangle <b>n'est pas</b> rectangle." },
    { type: "etapes", titre: "Exemple rédigé",
      html: "Le triangle $RST$ a pour côtés $RS = 7$ cm, $RT = 4$ cm et $ST = 6$ cm. Est-il rectangle ?",
      figure: T({ sommets: { R: [0, 0], S: [7, 0], T: [2.071, 3.422] }, cotes: { RS: "7 cm", RT: "4 cm", ST: "6 cm" } }),
      etapes: [
        "Le plus long côté est $[RS]$. On calcule séparément :",
        "D'une part : $RS^2 = 7^2 = 49$",
        "D'autre part : $RT^2 + ST^2 = 4^2 + 6^2 = 16 + 36 = 52$",
        "On a $RS^2 \\neq RT^2 + ST^2$, donc le triangle $RST$ n'est pas rectangle."
      ] }
  ],

  // ======================= QUIZ =======================
  quiz: [
    {
      question: "Le triangle $ABC$ est rectangle en $A$. Quelle est son hypoténuse ?",
      figure: T({ sommets: { A: [0, 0], B: [5, 0], C: [0, 3.5] }, angleDroit: "A" }),
      choix: ["$[AB]$", "$[AC]$", "$[BC]$"], bonne: 2,
      explication: "L'hypoténuse est le côté en face de l'angle droit. L'angle droit est en $A$, donc l'hypoténuse est $[BC]$."
    },
    {
      question: "En quel sommet se trouve l'angle droit ?",
      figure: T({ sommets: { E: [0, 0], D: [3.46, 2], F: [-1.5, 2.6] }, angleDroit: "E" }),
      choix: ["En $D$", "En $E$", "En $F$"], bonne: 1,
      explication: "Le petit carré indique l'angle droit : il est en $E$."
    },
    {
      question: "Le triangle $MNP$ est rectangle en $N$. Quelle est son hypoténuse ?",
      figure: T({ sommets: { N: [0, 0], M: [3.76, -1.37], P: [1.03, 2.82] }, angleDroit: "N" }),
      choix: ["$[MN]$", "$[MP]$", "$[NP]$"], bonne: 1,
      explication: "L'angle droit est en $N$ : le côté en face est $[MP]$."
    },
    {
      question: "Le côté en rouge est :",
      figure: T({ sommets: { T: [0, 0], R: [-4, 0], S: [0, 3] }, angleDroit: "T", surligne: "RT" }),
      choix: ["l'hypoténuse", "un côté de l'angle droit"], bonne: 1,
      explication: "$[RT]$ touche l'angle droit en $T$ : c'est un côté de l'angle droit. L'hypoténuse est $[RS]$."
    },
    {
      question: "Dans un triangle rectangle, l'hypoténuse est toujours :",
      choix: ["le plus court côté", "le plus long côté", "ça dépend du triangle"], bonne: 1,
      explication: "L'hypoténuse est toujours le plus long côté du triangle rectangle."
    },
    {
      question: "On peut utiliser le théorème de Pythagore dans :",
      choix: ["n'importe quel triangle", "un triangle rectangle", "un triangle isocèle"], bonne: 1,
      explication: "Le théorème de Pythagore ne marche que dans un triangle <b>rectangle</b>."
    },
    {
      question: "Le triangle $IJK$ est rectangle en $I$. Quelle égalité est juste ?",
      figure: T({ sommets: { I: [0, 0], J: [0, 3.5], K: [5, 0] }, angleDroit: "I" }),
      choix: ["$IJ^2 = IK^2 + JK^2$", "$JK^2 = IJ^2 + IK^2$", "$JK = IJ + IK$"], bonne: 1,
      explication: "L'hypoténuse est $[JK]$, donc $JK^2 = IJ^2 + IK^2$. Attention : on additionne les <b>carrés</b>, pas les longueurs."
    },
    {
      question: "Combien mesure l'hypoténuse ?",
      figure: T({ sommets: { A: [0, 0], B: [8, 0], C: [0, 6] }, angleDroit: "A", cotes: { AB: "8 cm", AC: "6 cm", BC: "?" } }),
      reponse: 10, unite: "cm",
      explication: "$BC^2 = 6^2 + 8^2 = 36 + 64 = 100$, donc $BC = \\sqrt{100} = 10$ cm."
    }
  ],

  // ======================= EXERCICES =======================
  exercices: [
    {
      titre: "Calculer l'hypoténuse",
      enonce: "Le triangle $KLM$ est rectangle en $K$, avec $KL = 9$ cm et $KM = 12$ cm. Calculer $LM$.",
      figure: T({ sommets: { K: [0, 0], L: [0, 9], M: [12, 0] }, angleDroit: "K", cotes: { KL: "9 cm", KM: "12 cm", LM: "?" } }),
      indice: "Repère l'angle droit : l'hypoténuse est le côté en face.",
      correction: "Le triangle $KLM$ est rectangle en $K$, donc d'après le théorème de Pythagore :<br>" +
        "$LM^2 = KL^2 + KM^2 = 9^2 + 12^2 = 81 + 144 = 225$<br>$LM = \\sqrt{225} = 15$ cm."
    },
    {
      titre: "Calculer un côté de l'angle droit",
      enonce: "Le triangle $PQR$ est rectangle en $Q$, avec $PR = 17$ cm et $PQ = 8$ cm. Calculer $QR$.",
      figure: T({ sommets: { Q: [0, 0], P: [0, 8], R: [15, 0] }, angleDroit: "Q", cotes: { PQ: "8 cm", PR: "17 cm", QR: "?" } }),
      indice: "Écris l'égalité de Pythagore avec l'hypoténuse $[PR]$, puis isole $QR^2$.",
      correction: "Le triangle $PQR$ est rectangle en $Q$, donc d'après le théorème de Pythagore :<br>" +
        "$PR^2 = PQ^2 + QR^2$, donc $17^2 = 8^2 + QR^2$, soit $289 = 64 + QR^2$<br>" +
        "$QR^2 = 289 - 64 = 225$<br>$QR = \\sqrt{225} = 15$ cm."
    },
    {
      titre: "Rectangle ou pas ?",
      enonce: "Pour chaque triangle, dire s'il est rectangle ou non. Justifier.<br>" +
        "<b>a)</b> $ABC$ avec $AB = 9$ cm, $AC = 12$ cm et $BC = 15$ cm.<br>" +
        "<b>b)</b> $DEF$ avec $DE = 5$ cm, $EF = 6$ cm et $DF = 8$ cm.",
      figure: [
        T({ sommets: { B: [0, 0], C: [15, 0], A: [5.4, 7.2] }, cotes: { AB: "9 cm", AC: "12 cm", BC: "15 cm" }, legende: "a) Triangle ABC" }),
        T({ sommets: { D: [0, 0], F: [8, 0], E: [3.3125, 3.745] }, cotes: { DE: "5 cm", EF: "6 cm", DF: "8 cm" }, legende: "b) Triangle DEF" })
      ],
      indice: "Repère le plus long côté, puis compare son carré avec la somme des carrés des deux autres.",
      correction: "<b>a)</b> Le plus long côté est $[BC]$.<br>D'une part $BC^2 = 15^2 = 225$. D'autre part $AB^2 + AC^2 = 81 + 144 = 225$.<br>" +
        "On a $BC^2 = AB^2 + AC^2$, donc d'après la réciproque du théorème de Pythagore, $ABC$ est rectangle en $A$.<br><br>" +
        "<b>b)</b> Le plus long côté est $[DF]$.<br>D'une part $DF^2 = 8^2 = 64$. D'autre part $DE^2 + EF^2 = 25 + 36 = 61$.<br>" +
        "On a $DF^2 \\neq DE^2 + EF^2$, donc $DEF$ n'est pas rectangle."
    },
    {
      titre: "Tracer, mesurer, calculer",
      enonce: "$ABC$ est un triangle rectangle en $A$ tel que $AB = 5$ cm et $AC = 7$ cm.<br>" +
        "<b>1.</b> Tracer le triangle $ABC$ en vraie grandeur.<br>" +
        "<b>2.</b> Mesurer la longueur $BC$ à la règle.<br>" +
        "<b>3.</b> Calculer $BC$ avec le théorème de Pythagore. Arrondir au dixième.<br>" +
        "<b>4.</b> Comparer les deux résultats.",
      indice: "Commence par tracer l'angle droit en $A$ avec l'équerre, puis reporte $AB$ et $AC$ sur chaque côté.",
      figureCorrection: T({ sommets: { A: [0, 0], B: [5, 0], C: [0, 7] }, angleDroit: "A", cotes: { AB: "5 cm", AC: "7 cm", BC: "≈ 8,6 cm" }, hauteur: 300 }),
      correction: "<b>2.</b> On mesure environ $8{,}6$ cm.<br>" +
        "<b>3.</b> Le triangle $ABC$ est rectangle en $A$, donc d'après le théorème de Pythagore :<br>" +
        "$BC^2 = AB^2 + AC^2 = 25 + 49 = 74$, donc $BC = \\sqrt{74} \\approx 8{,}6$ cm.<br>" +
        "<b>4.</b> Les deux résultats sont presque les mêmes : la mesure à la règle est moins précise, le calcul donne la valeur exacte $\\sqrt{74}$."
    },
    {
      titre: "Avec des lettres",
      enonce: "Un triangle a des côtés de longueurs $x$, $y$ et $z$, où $z$ est la plus grande longueur.<br>" +
        "<b>1.</b> Quelle condition doit vérifier $z$ pour que le triangle soit rectangle ?<br>" +
        "<b>2.</b> Dans ce cas, où se trouve l'angle droit ?<br>" +
        "<b>3.</b> Application : si $x = 3$ et $y = 4$, que doit valoir $z$ ?",
      figure: T({ sommets: { U: [0, 0], V: [6, 0], W: [1.8, 3.6] }, sansNoms: true, cotes: { UW: "x", VW: "y", UV: "z" } }),
      indice: "Pense à la réciproque : le plus long côté joue le rôle de l'hypoténuse.",
      correction: "<b>1.</b> Le triangle est rectangle si $z^2 = x^2 + y^2$.<br>" +
        "<b>2.</b> L'angle droit est en face du côté $z$ (entre les côtés $x$ et $y$).<br>" +
        "<b>3.</b> $z^2 = 3^2 + 4^2 = 25$, donc $z = 5$."
    }
  ],

  // ======================= TYPE BREVET =======================
  // Exercices repris de la planche « Entraînement brevet : Pythagore ».
  brevet: [
    {
      titre: "Triangles emboîtés", points: "3 questions",
      enonce: "Sur le dessin ci-dessous, les points $A$, $B$ et $E$ sont alignés, et $C$ est le milieu de $[BD]$." +
        '<ol class="questions"><li>Quelle est la nature du triangle $ABC$ ? Justifier.</li>' +
        "<li>En déduire la nature du triangle $BDE$.</li>" +
        "<li>Calculer $ED$. Arrondir le résultat au dixième.</li></ol>",
      figure: Figures.libre({
        points: { A: [0, 0], B: [4, 0], E: [11, 0], C: [4, 3], D: [4, 6] },
        segments: ["AE", "BD", "AC", "DE"],
        cotes: [["A", "B", "4"], ["B", "E", "7"], ["B", "C", "3", -0.4], ["C", "D", "3", -0.4], ["A", "C", "5"]],
        decalages: { B: [-4, -18], C: [6, 0], D: [-4, 12] }, hauteur: 300
      }),
      indice: "Question 1 : calcule $AC^2$ d'une part, $AB^2 + BC^2$ d'autre part. Question 3 : combien mesure $BD$ ?",
      correction: "<b>1.</b> Dans le triangle $ABC$, le plus long côté est $[AC]$.<br>" +
        "D'une part $AC^2 = 5^2 = 25$. D'autre part $AB^2 + BC^2 = 4^2 + 3^2 = 16 + 9 = 25$.<br>" +
        "On a $AC^2 = AB^2 + BC^2$, donc d'après la réciproque du théorème de Pythagore, $ABC$ est rectangle en $B$.<br>" +
        "<b>2.</b> Les droites $(AB)$ et $(BC)$ sont perpendiculaires. Comme $E$ est sur $(AB)$ et $D$ sur $(BC)$, l'angle $\\widehat{DBE}$ est droit : $BDE$ est rectangle en $B$.<br>" +
        "<b>3.</b> $C$ est le milieu de $[BD]$, donc $BD = 2 \\times 3 = 6$.<br>" +
        "$BDE$ est rectangle en $B$, donc d'après le théorème de Pythagore : $ED^2 = BD^2 + BE^2 = 36 + 49 = 85$.<br>" +
        "$ED = \\sqrt{85} \\approx 9{,}2$."
    },
    {
      titre: "Le cross du collège", points: "5 questions",
      enonce: "Voici le parcours du cross du collège, schématisé ci-dessous." +
        '<ol class="questions"><li>Montrer que la longueur $NT$ est égale à $194$ m.</li>' +
        "<li>Le départ et l'arrivée de chaque course se trouvent au point $B$. Calculer la longueur d'un tour de parcours.</li>" +
        "<li>Les élèves de 4e doivent effectuer 4 tours de parcours. Calculer la longueur totale de leur course.</li>" +
        "<li>Le vainqueur a effectué sa course en 10 minutes et 42 secondes. Calculer sa vitesse moyenne en m/s. Arrondir au centième.</li>" +
        "<li>S'il garde cette vitesse, pourrait-il battre un champion qui a couru 15 km en 55 minutes et 11 secondes ?</li></ol>",
      figure: Figures.libre({
        points: { O: [0, 155], N: [234, 155], B: [0, 0], Y: [90, 0], T: [90, 25], U: [90, 155] },
        segments: ["BO", "ON", "NT", "TY", "YB"], pointilles: ["UT"],
        anglesDroits: ["BON", "YBO", "TYB", "NUT"],
        cotes: [["O", "N", "234 m", 20], ["O", "B", "155 m", 28], ["B", "Y", "90 m"], ["T", "Y", "25 m", 22]],
        decalages: { U: [-14, 10], T: [-16, 0] }, hauteur: 340
      }),
      indice: "Dans le triangle $NUT$ rectangle en $U$ : $UN = 234 - 90$ et $UT = 155 - 25$.",
      correction: "<b>1.</b> $UN = 234 - 90 = 144$ m et $UT = 155 - 25 = 130$ m.<br>" +
        "Le triangle $NUT$ est rectangle en $U$, donc d'après le théorème de Pythagore : $NT^2 = UN^2 + UT^2 = 20\\,736 + 16\\,900 = 37\\,636$.<br>" +
        "$NT = \\sqrt{37\\,636} = 194$ m.<br>" +
        "<b>2.</b> Un tour : $BO + ON + NT + TY + YB = 155 + 234 + 194 + 25 + 90 = 698$ m.<br>" +
        "<b>3.</b> $4 \\times 698 = 2\\,792$ m.<br>" +
        "<b>4.</b> 10 min 42 s $= 642$ s. Vitesse : $2\\,792 \\div 642 \\approx 4{,}35$ m/s.<br>" +
        "<b>5.</b> 55 min 11 s $= 3\\,311$ s. Vitesse du champion : $15\\,000 \\div 3\\,311 \\approx 4{,}53$ m/s.<br>" +
        "$4{,}35 < 4{,}53$ : à cette vitesse, il ne battrait pas le champion."
    },
    {
      titre: "Le terrain de la famille Hoarau", points: "3 questions",
      enonce: "La famille Hoarau possède un terrain $ABCD$ en forme de trapèze rectangle. On donne $AB = 15$ m, $AD = 20$ m et $DC = 25$ m." +
        '<ol class="questions"><li>Montrer que l\'aire du terrain est égale à $400$ m².</li>' +
        "<li>Calculer $BC$. Arrondir au dixième de mètre.</li>" +
        "<li>M. Hoarau aura-t-il assez de 90 mètres de grillage pour clôturer son terrain ? Justifier.</li></ol>",
      figure: Figures.libre({
        points: { A: [0, 20], B: [15, 20], C: [25, 0], D: [0, 0], H: [15, 0] },
        polygone: "ABCD", segments: ["AB", "BC", "CD", "DA"], pointilles: ["BH"],
        anglesDroits: ["DAB", "CDA", "BHC"],
        cotes: [["A", "B", "15 m"], ["A", "D", "20 m", 3], ["D", "C", "25 m", 3.6]],
        decalages: { H: [-4, -18] }, hauteur: 300
      }),
      indice: "Question 2 : utilise le triangle $BHC$, rectangle en $H$. Combien mesurent $BH$ et $HC$ ?",
      correction: "<b>1.</b> Aire d'un trapèze : $\\dfrac{(AB + DC) \\times AD}{2} = \\dfrac{(15 + 25) \\times 20}{2} = 400$ m².<br>" +
        "<i>(Autre méthode : rectangle $ABHD$ de $15 \\times 20 = 300$ m², plus triangle $BHC$ de $\\dfrac{10 \\times 20}{2} = 100$ m².)</i><br>" +
        "<b>2.</b> $ABHD$ est un rectangle, donc $BH = AD = 20$ m et $DH = AB = 15$ m, d'où $HC = 25 - 15 = 10$ m.<br>" +
        "Le triangle $BHC$ est rectangle en $H$, donc d'après le théorème de Pythagore : $BC^2 = BH^2 + HC^2 = 400 + 100 = 500$.<br>" +
        "$BC = \\sqrt{500} \\approx 22{,}4$ m.<br>" +
        "<b>3.</b> Périmètre : $15 + 22{,}4 + 25 + 20 = 82{,}4$ m. Comme $82{,}4 < 90$, il aura assez de grillage."
    },
    {
      titre: "Les étagères du chalet", points: "1 question",
      enonce: "Dans un chalet, un berger aménage l'espace sous son toit. Le segment $[CB]$ représente le plancher et le segment $[AB]$ le mur. " +
        "Il mesure : $AB = 1{,}80$ m ; $BC = 2{,}40$ m ; $AC = 3$ m. <i>La figure n'est pas à l'échelle.</i>" +
        '<ol class="questions"><li>Démontrer que le triangle $ABC$ est rectangle en $B$.</li></ol>',
      figure: Figures.libre({
        points: { A: [0, 1.8], B: [0, 0], C: [-2.4, 0] },
        polygone: "ABC", segments: ["AB", "BC", "CA"],
        cotes: [["A", "B", "1,80 m", 0.55], ["B", "C", "2,40 m"], ["A", "C", "3 m"]], hauteur: 260
      }),
      indice: "Le plus long côté est $[AC]$.",
      correction: "Le plus long côté est $[AC]$.<br>" +
        "D'une part $AC^2 = 3^2 = 9$. D'autre part $AB^2 + BC^2 = 1{,}8^2 + 2{,}4^2 = 3{,}24 + 5{,}76 = 9$.<br>" +
        "On a $AC^2 = AB^2 + BC^2$, donc d'après la réciproque du théorème de Pythagore, $ABC$ est rectangle en $B$."
    }
  ]
});
