/* =========================================================
   Moteur du site de cours. Pas besoin de modifier ce fichier
   pour ajouter une leçon : tout se passe dans le dossier "lecons".
   ========================================================= */
(function () {
  "use strict";

  // ---------- Outils ----------
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "class") e.className = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function formules(zone) {
    if (window.renderMathInElement) {
      renderMathInElement(zone, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    }
  }
  var compteurFigures = 0;
  function figure(bloc) {
    var id = "fig" + (++compteurFigures);
    var cadre = el("div", { class: "figure" });
    var boite = el("div", { id: id, class: "jxgbox" });
    boite.style.height = (bloc.hauteur || 360) + "px";
    cadre.appendChild(boite);
    if (bloc.legende) cadre.appendChild(el("div", { class: "legende" }, bloc.legende));
    // La figure est dessinée quand elle devient visible (sinon sa taille est nulle).
    cadre._dessiner = function () {
      if (cadre._fait || !window.JXG || typeof bloc.construire !== "function" || !boite.offsetWidth) return;
      cadre._fait = true;
      boite.style.height = Math.round((bloc.hauteur || 360) * (document.documentElement.classList.contains("projection") ? 1.4 : 1)) + "px";
      var board = JXG.JSXGraph.initBoard(id, {
        boundingbox: bloc.cadre || [-6, 6, 6, -6],
        keepaspectratio: true, axis: !!bloc.axes, grid: !!bloc.grille,
        showCopyright: false, showNavigation: false, pan: { enabled: false }, zoom: { enabled: false }
      });
      cadre._board = board;
      bloc.construire(board, JXG);
    };
    return cadre;
  }
  function ajouterFigures(parent, f) {
    if (!f) return;
    var liste = [].concat(f);
    if (liste.length === 1) { parent.appendChild(figure(liste[0])); return; }
    var rangee = el("div", { class: "figures-cote" });
    liste.forEach(function (x) { rangee.appendChild(figure(x)); });
    parent.appendChild(rangee);
  }

  /* Figures.triangle({ sommets: {A:[0,0], B:[4,0], C:[0,3]}, angleDroit: "A",
                        cotes: {AB: "4 cm", BC: "?"}, surligne: "BC", legende: "..." })
     Dessine un triangle avec ses noms, ses longueurs et l'angle droit. */
  window.Figures = {
    triangle: function (o) {
      var noms = Object.keys(o.sommets), P = noms.map(function (n) { return o.sommets[n]; });
      var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
      var w = Math.max.apply(null, xs) - Math.min.apply(null, xs), h = Math.max.apply(null, ys) - Math.min.apply(null, ys);
      var m = Math.max(w, h) * 0.18 + 0.6;
      var gx = (xs[0] + xs[1] + xs[2]) / 3, gy = (ys[0] + ys[1] + ys[2]) / 3;
      return {
        cadre: [Math.min.apply(null, xs) - m, Math.max.apply(null, ys) + m, Math.max.apply(null, xs) + m, Math.min.apply(null, ys) - m],
        hauteur: o.hauteur || 260, legende: o.legende,
        construire: function (board) {
          var pts = {};
          noms.forEach(function (n, i) {
            var dx = P[i][0] - gx, dy = P[i][1] - gy, d = Math.sqrt(dx * dx + dy * dy) || 1;
            pts[n] = board.create("point", P[i], { name: o.sansNoms ? "" : n, fixed: true, size: 2, color: "#1d2433",
              label: { fontSize: 18, offset: [dx / d * 16 - 6, dy / d * 16 - 2] } });
          });
          board.create("polygon", noms.map(function (n) { return pts[n]; }), { fillColor: o.couleur || "#ffb37a", fillOpacity: 0.3,
            borders: { strokeColor: "#1d2433", strokeWidth: 2 }, vertices: { visible: false } });
          if (o.angleDroit) {
            var autres = noms.filter(function (n) { return n !== o.angleDroit; });
            board.create("angle", [pts[autres[0]], pts[o.angleDroit], pts[autres[1]]], { type: "square", radius: m * 0.35, withLabel: false, fillOpacity: 0.25, strokeColor: "#b5470b", fillColor: "#b5470b" });
          }
          if (o.surligne) [].concat(o.surligne).forEach(function (c) {
            board.create("segment", [pts[c[0]], pts[c[1]]], { strokeColor: "#ff7a1a", strokeWidth: 6, strokeOpacity: 0.7 });
          });
          for (var c in (o.cotes || {})) {
            var a = o.sommets[c[0]], b = o.sommets[c[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
            var nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.sqrt(nx * nx + ny * ny);
            if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; }
            board.create("text", [mx + nx / nl * m * 0.4, my + ny / nl * m * 0.4, o.cotes[c]],
              { fontSize: 17, anchorX: "middle", anchorY: "middle", fixed: true, cssStyle: "font-family: system-ui, sans-serif;" });
          }
        }
      };
    }
  };

  /* Figures.libre({ points: {A:[0,0], ...}, cotes: [["A","B","4"]], segments: ["AB","BC"],
                     pointilles: ["UT"], anglesDroits: ["BAC"], polygone: "ABC", cachesPoints: ["U"] })
     Pour les figures plus libres (exercices type brevet). */
  window.Figures.libre = function (o) {
    var noms = Object.keys(o.points), P = noms.map(function (n) { return o.points[n]; });
    var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
    var w = Math.max.apply(null, xs) - Math.min.apply(null, xs), h = Math.max.apply(null, ys) - Math.min.apply(null, ys);
    var m = Math.max(w, h) * 0.2 + 0.5;
    var gx = xs.reduce(function (a, b) { return a + b; }) / xs.length, gy = ys.reduce(function (a, b) { return a + b; }) / ys.length;
    return {
      cadre: [Math.min.apply(null, xs) - m, Math.max.apply(null, ys) + m, Math.max.apply(null, xs) + m, Math.min.apply(null, ys) - m],
      hauteur: o.hauteur || 300, legende: o.legende,
      construire: function (board) {
        var pts = {};
        noms.forEach(function (n, i) {
          var dx = P[i][0] - gx, dy = P[i][1] - gy, d = Math.sqrt(dx * dx + dy * dy) || 1;
          var dec = (o.decalages && o.decalages[n]) || [dx / d * 16 - 6, dy / d * 16 - 2];
          pts[n] = board.create("point", P[i], { name: n, fixed: true, size: 2, color: "#1d2433", label: { fontSize: 17, offset: dec } });
        });
        if (o.polygone) board.create("polygon", o.polygone.split("").map(function (n) { return pts[n]; }),
          { fillColor: "#ffb37a", fillOpacity: 0.25, borders: { visible: false }, vertices: { visible: false } });
        (o.segments || []).forEach(function (s) { board.create("segment", [pts[s[0]], pts[s[1]]], { strokeColor: "#1d2433", strokeWidth: 2 }); });
        (o.pointilles || []).forEach(function (s) { board.create("segment", [pts[s[0]], pts[s[1]]], { strokeColor: "#5b6478", strokeWidth: 1.5, dash: 2 }); });
        (o.anglesDroits || []).forEach(function (a) {
          board.create("angle", [pts[a[0]], pts[a[1]], pts[a[2]]], { type: "square", radius: m * 0.3, withLabel: false, fillOpacity: 0.25, strokeColor: "#b5470b", fillColor: "#b5470b" });
        });
        (o.cotes || []).forEach(function (c) {
          var a = o.points[c[0]], b = o.points[c[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          var nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.sqrt(nx * nx + ny * ny);
          if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; }
          var dist = c[3] !== undefined ? c[3] : m * 0.45;
          board.create("text", [mx + nx / nl * dist, my + ny / nl * dist, c[2]],
            { fontSize: 16, anchorX: "middle", anchorY: "middle", fixed: true, cssStyle: "font-family: system-ui, sans-serif;" });
        });
      }
    };
  };

  function dessinerFigures(zone) {
    zone.querySelectorAll(".figure").forEach(function (f) { if (f._dessiner) f._dessiner(); });
  }

  // ---------- Navigation : index.html (accueil) ou index.html#pythagore (leçon) ----------
  var cache = {}, ouvrirCourant = null, partiesCourantes = [];
  function trouver(id) { return (window.LISTE_LECONS || []).filter(function (l) { return l.id === id; })[0]; }

  function accueil() {
    var zone = document.getElementById("liste");
    if (zone.childNodes.length) return;
    var lecons = window.LISTE_LECONS || [];
    var pretes = lecons.filter(function (l) { return l.pret !== false; });
    var aVenir = lecons.filter(function (l) { return l.pret === false; });
    // Les leçons prêtes : de vraies cartes, bien visibles
    zone.appendChild(el("h2", null, "leçons prêtes"));
    var grille = el("div", { class: "grille" });
    pretes.forEach(function (l) {
      var carte = el("a", { class: "carte-lecon", href: "#" + l.id });
      carte.innerHTML = '<div class="theme">' + l.theme + '</div><div class="nom">' + l.titre + '</div><div class="etat">Ouvrir la leçon</div>';
      grille.appendChild(carte);
    });
    zone.appendChild(grille);
    // Les leçons à venir : une simple liste discrète, rangée par thème
    if (aVenir.length) {
      zone.appendChild(el("h2", null, "à venir"));
      var liste = el("div", { class: "liste-a-venir" });
      var themes = [];
      aVenir.forEach(function (l) { if (themes.indexOf(l.theme) < 0) themes.push(l.theme); });
      themes.forEach(function (t) {
        var ligne = el("div", { class: "ligne-a-venir" });
        ligne.appendChild(el("span", { class: "theme" }, t));
        var noms = el("span", { class: "noms" });
        aVenir.filter(function (l) { return l.theme === t; }).forEach(function (l) { noms.appendChild(el("span", { class: "nom" }, l.titre.replace(/^(Le |La |Les |L')/, ""))); });
        ligne.appendChild(noms);
        liste.appendChild(ligne);
      });
      zone.appendChild(liste);
    }
  }

  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    var info = id && trouver(id);
    var vueAccueil = document.getElementById("vue-accueil"), contenu = document.getElementById("contenu");
    window.scrollTo(0, 0);
    if (!info || info.pret === false) {
      vueAccueil.hidden = false; contenu.hidden = true; ouvrirCourant = null;
      document.getElementById("titre-lecon").textContent = "";
      var etat0 = document.getElementById("barre-etat");
      if (etat0) etat0.innerHTML = "<span>● accueil</span><span>" + (window.LISTE_LECONS || []).filter(function (l) { return l.pret !== false; }).length + " leçon(s) prête(s)</span><span class=\"droite\">P projection</span>";
      document.getElementById("retour").hidden = true;
      document.title = "Cours de maths 4e";
      accueil();
      return;
    }
    vueAccueil.hidden = true; contenu.hidden = false;
    document.getElementById("retour").hidden = false;
    if (cache[id]) return afficherLecon(cache[id]);
    contenu.innerHTML = '<p class="vide">Chargement…</p>';
    window.definirLecon = function (lecon) { cache[id] = lecon; if (location.hash.slice(1) === id) afficherLecon(lecon); };
    var s = document.createElement("script");
    s.src = "lecons/" + id + ".js";
    s.onerror = function () { contenu.innerHTML = '<p class="vide">Le fichier lecons/' + id + '.js est introuvable.</p>'; };
    document.body.appendChild(s);
  }

  function demarrer() {
    window.addEventListener("hashchange", route);
    // Raccourcis clavier : 1 à 4 pour les onglets
    document.addEventListener("keydown", function (ev) {
      if (ev.target.tagName === "INPUT" || !ouvrirCourant) return;
      if (ev.key === "Escape") {
        var ouverte = document.querySelector("#contenu .section.active");
        if (ouverte && ouverte._fermer) ouverte._fermer();
        return;
      }
      if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
        var sec = document.querySelector("#contenu .section.active");
        if (sec && sec._defiler) { sec._defiler(ev.key === "ArrowRight" ? 1 : -1); ev.preventDefault(); }
        return;
      }
      var i = ["1", "2", "3", "4"].indexOf(ev.key);
      if (i >= 0 && partiesCourantes[i]) ouvrirCourant(partiesCourantes[i].cle);
    });
    route();
  }

  function afficherLecon(L) {
    document.title = L.titre + " · Cours de maths";
    document.getElementById("titre-lecon").textContent = L.titre;
    var etat = document.getElementById("barre-etat");
    if (etat) etat.innerHTML = "<span>● " + L.titre + "</span><span>4e</span><span class=\"droite\">1–4 parties · ← → exos · P projection</span>";
    var contenu = document.getElementById("contenu");
    contenu.innerHTML = "";
    contenu.appendChild(el("h1", null, L.titre));
    if (L.objectif) contenu.appendChild(el("p", { class: "sous-titre" }, L.objectif));

    var parties = [
      { cle: "cours", nom: "Cours", fichier: "cours.md", faire: sectionCours },
      { cle: "quiz", nom: "Quiz", fichier: "quiz.js", faire: sectionQuiz },
      { cle: "exercices", nom: "Exercices", fichier: "exercices.md", faire: sectionExercices }
    ];
    if (L.brevet) parties.push({ cle: "brevet", nom: "Type brevet", fichier: "brevet.md", faire: sectionExercices });
    var nav = el("nav", { class: "onglets" });
    contenu.appendChild(nav);
    var sections = {};
    parties.forEach(function (p, i) {
      var sec = el("section", { class: "section " + p.cle });
      p.faire(sec, L[p.cle] || []);
      formules(sec);
      sections[p.cle] = sec;
      contenu.appendChild(sec);
      nav.appendChild(el("button", { "data-cle": p.cle, onclick: function () { ouvrir(p.cle); } }, '<span class="num">0' + (i + 1) + '</span> ' + p.nom + ' <span class="ext">' + (p.fichier || "") + "</span>"));
    });
    function ouvrir(cle) {
      nav.querySelectorAll("button").forEach(function (b) { b.classList.toggle("actif", b.getAttribute("data-cle") === cle); });
      for (var k in sections) sections[k].classList.toggle("active", k === cle);
      dessinerFigures(sections[cle]);
      try { sessionStorage.setItem("onglet-" + L.titre, cle); } catch (e) {}
    }
    ouvrirCourant = ouvrir; partiesCourantes = parties;
    var dernier = "cours";
    try { dernier = sessionStorage.getItem("onglet-" + L.titre) || "cours"; } catch (e) {}
    ouvrir(sections[dernier] ? dernier : "cours");
  }

  // ---------- Cours ----------
  var etiquettes = { definition: "Définition", propriete: "Propriété", exemple: "Exemple", remarque: "Remarque", methode: "Méthode" };
  function sectionCours(sec, blocs) {
    sec.classList.add("cours");
    if (!blocs.length) sec.appendChild(el("p", { class: "vide" }, "Cours à écrire."));
    blocs.forEach(function (b) {
      if (b.type === "titre") sec.appendChild(el("h2", null, b.texte));
      else if (b.type === "texte") sec.appendChild(el("p", null, b.html));
      else if (b.type === "figure") sec.appendChild(figure(b));
      else if (b.type === "a-completer") sec.appendChild(el("div", { class: "a-completer" }, "À compléter : " + b.html));
      else if (b.type === "etapes") sec.appendChild(blocEtapes(b));
      else if (etiquettes[b.type]) {
        var d = el("div", { class: "bloc " + b.type });
        d.appendChild(el("div", { class: "etiquette" }, etiquettes[b.type] + (b.titre ? " : " + b.titre : "")));
        d.appendChild(el("div", null, b.html));
        ajouterFigures(d, b.figure);
        sec.appendChild(d);
      }
    });
  }
  function blocEtapes(b) {
    var d = el("div", { class: "bloc methode etapes" });
    d.appendChild(el("div", { class: "etiquette" }, b.titre || "Étapes"));
    if (b.html) d.appendChild(el("div", null, b.html));
    ajouterFigures(d, b.figure);
    var ol = el("ol");
    b.etapes.forEach(function (t) { ol.appendChild(el("li", { class: "cachee" }, t)); });
    d.appendChild(ol);
    var actions = el("div");
    var suivant = el("button", { class: "principal", onclick: function () {
      var c = ol.querySelector("li.cachee");
      if (c) c.classList.remove("cachee");
      if (!ol.querySelector("li.cachee")) suivant.disabled = true;
    } }, "Étape suivante");
    var tout = el("button", { onclick: function () {
      ol.querySelectorAll("li").forEach(function (li) { li.classList.remove("cachee"); }); suivant.disabled = true;
    } }, "Tout montrer");
    actions.appendChild(suivant); actions.appendChild(document.createTextNode(" ")); actions.appendChild(tout);
    d.appendChild(actions);
    return d;
  }

  // ---------- Exercices ----------
  // Diaporama horizontal : chaque exercice est une grande fenêtre ; on les fait
  // glisser de gauche à droite (souris, doigt, flèches ← → ou boutons).
  function sectionExercices(sec, exos) {
    if (!exos.length) { sec.appendChild(el("p", { class: "vide" }, "Pas encore d'exercices.")); return; }
    var cadre = el("div", { class: "diaporama" });
    var piste = el("div", { class: "diapo-piste" });
    var points = el("div", { class: "diapo-points" });
    var diapos = [], puces = [], actuel = 0;
    exos.forEach(function (x, i) {
      var diapo = el("div", { class: "diapo" });
      var d = el("div", { class: "exercice grand" });
      d.appendChild(el("div", { class: "surtitre" }, "Exercice " + (i + 1) + " sur " + exos.length + (x.points ? " · " + x.points : "")));
      d.appendChild(el("h3", null, x.titre || ("Exercice " + (i + 1))));
      var corps = el("div", { class: "corps-exo" + (x.figure ? " avec-figure" : "") });
      corps.appendChild(el("div", { class: "enonce" }, x.enonce));
      var colFig = el("div", { class: "col-figure" });
      ajouterFigures(colFig, x.figure);
      corps.appendChild(colFig);
      d.appendChild(corps);
      var actions = el("div", { class: "actions" });
      d.appendChild(actions);
      [["indice", "Indice"], ["correction", "Correction"]].forEach(function (p) {
        if (!x[p[0]]) return;
        var rep = el("div", { class: "reponse " + p[0] }, "<strong>" + p[1] + " :</strong> " + x[p[0]]);
        if (p[0] === "correction") ajouterFigures(rep, x.figureCorrection);
        d.appendChild(rep);
        actions.appendChild(el("button", { onclick: function () { rep.classList.toggle("visible"); dessinerFigures(rep); } }, "Afficher " + p[1].toLowerCase()));
      });
      diapo.appendChild(d);
      diapos.push(diapo); piste.appendChild(diapo);
      var puce = el("button", { class: "puce", onclick: function () { aller(i); } }, (i + 1) + ". " + (x.titre || "Exercice"));
      puces.push(puce); points.appendChild(puce);
    });
    var prec = el("button", { class: "diapo-fleche gauche", "aria-label": "Exercice précédent", onclick: function () { aller(actuel - 1); } }, "←");
    var suiv = el("button", { class: "diapo-fleche droite", "aria-label": "Exercice suivant", onclick: function () { aller(actuel + 1); } }, "→");
    var plein = el("button", { class: "diapo-plein", onclick: function () {
      try { if (document.fullscreenElement) document.exitFullscreen(); else if (cadre.requestFullscreen) cadre.requestFullscreen(); } catch (e) {}
    } }, "⛶ Plein écran");
    cadre.appendChild(piste); cadre.appendChild(prec); cadre.appendChild(suiv); cadre.appendChild(plein);
    sec.appendChild(points); sec.appendChild(cadre);

    function aller(n) {
      if (n < 0 || n >= diapos.length) return;
      piste.scrollTo({ left: n * piste.clientWidth, behavior: "smooth" });
    }
    function majEtat() {
      var n = Math.round(piste.scrollLeft / Math.max(1, piste.clientWidth));
      actuel = Math.max(0, Math.min(diapos.length - 1, n));
      puces.forEach(function (b, k) { b.classList.toggle("actif", k === actuel); });
      prec.disabled = actuel === 0; suiv.disabled = actuel === diapos.length - 1;
    }
    piste.addEventListener("scroll", function () { window.requestAnimationFrame(majEtat); });
    sec._defiler = function (sens) { aller(actuel + sens); };
    // Les figures de toutes les fenêtres sont dessinées quand l'onglet s'ouvre
    new MutationObserver(function () { if (sec.classList.contains("active")) { dessinerFigures(piste); majEtat(); } })
      .observe(sec, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("fullscreenchange", function () { setTimeout(function () { aller(actuel); }, 100); });
    majEtat();
  }

  // ---------- Quiz ----------
  function sectionQuiz(sec, questions) {
    if (!questions.length) { sec.appendChild(el("p", { class: "vide" }, "Pas encore de quiz.")); return; }
    var n = 0, score = 0;
    function suivante() {
      sec.innerHTML = "";
      if (n >= questions.length) return fin();
      var q = questions[n];
      var entete = el("div", { class: "quiz-entete" }, "<span>Question " + (n + 1) + " sur " + questions.length + "</span><span>Score : " + score + "</span>");
      var barre = el("div", { class: "barre" }, '<div style="width:' + (100 * n / questions.length) + '%"></div>');
      var boite = el("div", { class: "question" });
      boite.appendChild(el("div", { class: "intitule" }, q.question));
      ajouterFigures(boite, q.figure);
      var retour = el("div");
      var bas = el("div", { class: "quiz-bas" });
      var btnSuiv = el("button", { class: "principal", onclick: function () { n++; suivante(); } }, n + 1 < questions.length ? "Question suivante" : "Voir le score");
      function corriger(juste, texteBonne) {
        if (juste) score++;
        retour.className = "retour " + (juste ? "juste" : "faux");
        retour.innerHTML = "<strong>" + (juste ? "Bravo !" : "Pas tout à fait.") + "</strong>" +
          (!juste && texteBonne ? "La bonne réponse : " + texteBonne + "<br>" : "") + (q.explication || "");
        formules(retour);
        bas.appendChild(btnSuiv);
        entete.lastChild.textContent = "Score : " + score;
      }
      if (q.reponse !== undefined) {
        // Question à réponse numérique
        var ligne = el("div", { class: "saisie" });
        var champ = el("input", { type: "text", inputmode: "decimal", placeholder: "Ta réponse" });
        var valider = el("button", { class: "principal" }, "Valider");
        function verifier() {
          var v = parseFloat(champ.value.replace(",", ".").replace(/\s/g, ""));
          if (isNaN(v)) { champ.focus(); return; }
          champ.disabled = valider.disabled = true;
          corriger(Math.abs(v - q.reponse) <= (q.tolerance || 0), String(q.reponse).replace(".", ",") + (q.unite ? " " + q.unite : ""));
        }
        valider.addEventListener("click", verifier);
        champ.addEventListener("keydown", function (e) { if (e.key === "Enter") verifier(); });
        ligne.appendChild(champ);
        if (q.unite) ligne.appendChild(el("span", null, q.unite));
        ligne.appendChild(valider);
        boite.appendChild(ligne);
      } else {
        // QCM
        var choix = el("div", { class: "choix" });
        q.choix.forEach(function (c, i) {
          var b = el("button", null, String.fromCharCode(65 + i) + ". " + c);
          b.addEventListener("click", function () {
            choix.querySelectorAll("button").forEach(function (x, j) { x.disabled = true; if (j === q.bonne) x.classList.add("juste"); });
            if (i !== q.bonne) b.classList.add("faux");
            corriger(i === q.bonne);
          });
          choix.appendChild(b);
        });
        boite.appendChild(choix);
      }
      boite.appendChild(retour);
      boite.appendChild(bas);
      sec.appendChild(entete); sec.appendChild(barre); sec.appendChild(boite);
      formules(boite);
      dessinerFigures(boite);
    }
    function fin() {
      var d = el("div", { class: "question score" });
      d.innerHTML = '<div class="gros">' + score + " / " + questions.length + "</div><p>" +
        (score === questions.length ? "Parfait !" : score >= questions.length / 2 ? "Bien joué, encore un petit effort." : "On revoit ça ensemble.") + "</p>";
      d.appendChild(el("button", { class: "principal", onclick: function () { n = 0; score = 0; suivante(); } }, "Recommencer"));
      sec.appendChild(d);
    }
    suivante();
    // Redessine les figures quand on revient sur l'onglet Quiz
    new MutationObserver(function () { if (sec.classList.contains("active")) dessinerFigures(sec); })
      .observe(sec, { attributes: true, attributeFilter: ["class"] });
  }

  // ---------- Mode projection (touche P) ----------
  // Redessine les figures à la nouvelle taille (après un changement de mode)
  function redessinerFigures() {
    setTimeout(function () {
      document.querySelectorAll(".figure").forEach(function (f) {
        if (f._board) { JXG.JSXGraph.freeBoard(f._board); f._board = null; }
        f._fait = false;
        if (f._dessiner) f._dessiner();
      });
    }, 350);
  }
  var pleinEcran = false;
  function projection() {
    document.documentElement.classList.toggle("projection");
    redessinerFigures();
    try {
      if (document.documentElement.classList.contains("projection")) { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
      else if (document.fullscreenElement) document.exitFullscreen();
    } catch (e) {}
  }
  document.addEventListener("keydown", function (ev) {
    if (ev.target.tagName === "INPUT") return;
    if (ev.key === "p" || ev.key === "P") projection();
  });
  document.addEventListener("fullscreenchange", function () {
    if (document.fullscreenElement) { pleinEcran = true; return; }
    if (pleinEcran) { pleinEcran = false; document.documentElement.classList.remove("projection"); }
    redessinerFigures();
  });

  window.SiteCours = { demarrer: demarrer, projection: projection };
})();
