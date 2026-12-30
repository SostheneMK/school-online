/* Site public : accueil, actualités, connexion et création de compte. */
(function () {
  "use strict";

  const Public = {};
  const CATEGORY_TONE = { Actualité: "tone-a", Communiqué: "tone-b", Info: "tone-c", Événement: "tone-d", Convocation: "tone-d" };

  function newsCover(a, index) {
    const tone = CATEGORY_TONE[a.category] || ["tone-a", "tone-b", "tone-c", "tone-d"][index % 4];
    const icon = a.category === "Actualité" ? "book" : a.category === "Communiqué" ? "megaphone" : "calendar";
    return '<div class="news-cover ' + tone + '"><span class="badge">' + Fmt.esc(a.category) + "</span>" + Icon(icon, 54) + "</div>";
  }

  function header(active) {
    const user = Store.currentUser();
    return (
      '<header class="site-header" id="site-header">' +
      '<div class="container site-header-inner">' +
      '<a class="brand" href="#/"><span class="brand-mark logo-img"><img src="assets/img/logo.png" alt="Logo Lycée Les Palmiers"></span><span class="brand-text"><strong>Lycée Les Palmiers</strong><small>' + Fmt.esc(Store.school().city) + ' · Centrafrique</small></span></a>' +
      '<nav class="site-nav" aria-label="Navigation principale">' +
      '<a href="#/"' + (active === "home" ? ' class="active"' : "") + '>Accueil</a>' +
      '<a href="#/actualites"' + (active === "news" ? ' class="active"' : "") + '>Actualités</a>' +
      '<a href="#/#le-lycee">Le lycée</a>' +
      '<a href="#/#espaces">Espaces</a>' +
      '<a href="#/#contact">Contact</a>' +
      "</nav>" +
      '<div class="site-actions">' +
      (user
        ? '<a class="btn btn-primary btn-sm" href="#/app">' + Icon("grid", 16) + " Mon espace</a>"
        : '<a class="btn btn-ghost btn-sm" href="#/connexion">Se connecter</a>' +
          '<a class="btn btn-primary btn-sm" href="#/inscription">Créer un compte</a>') +
      '<button class="icon-btn nav-toggle" type="button" data-act="toggleSiteNav" aria-label="Ouvrir le menu">' + Icon("menu", 22) + "</button>" +
      "</div></div></header>"
    );
  }

  function footer() {
    return (
      '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
      "<div><div class=\"footer-brand\"><span class=\"brand-mark\">LP</span><div><strong>Lycée Les Palmiers</strong><small>Savoir · Rigueur · Ouverture</small></div></div>" +
      "<p>Un établissement d'enseignement secondaire à Bangui, tourné vers l'excellence académique et l'épanouissement de chaque élève.</p>" +
      '<div class="mt-16 small" style="color:#b6a793">' + Icon("pin", 15) + " " + Store.school().address + "</div>" +
      '<div class="footer-social" aria-label="Réseaux sociaux">' +
      '<a href="#" title="Facebook" aria-label="Facebook"><img src="assets/img/facebook.png" alt="Facebook"></a>' +
      '<a href="#" title="Instagram" aria-label="Instagram"><img src="assets/img/instagram.png" alt="Instagram"></a>' +
      '<a href="#" title="WhatsApp" aria-label="WhatsApp"><img src="assets/img/whatsapp.png" alt="WhatsApp"></a>' +
      '<a href="mailto:' + Fmt.esc(Store.school().email) + '" title="Gmail" aria-label="E-mail"><img src="assets/img/gmail.png" alt="Gmail"></a>' +
      '</div></div>' +
      "<div><h4>Espaces</h4><ul>" +
      '<li><a href="#/connexion">Espace parents</a></li>' +
      '<li><a href="#/connexion">Espace enseignants</a></li>' +
      '<li><a href="#/connexion">Espace élèves</a></li>' +
      '<li><a href="#/connexion">Administration</a></li>' +
      "</ul></div>" +
      "<div><h4>Informations</h4><ul>" +
      '<li><a href="#/actualites">Actualités</a></li>' +
      '<li><a href="#/inscription">Créer un compte</a></li>' +
      '<li><a href="#/connexion">Se connecter</a></li>' +
      '<li><a href="#/#contact">Nous contacter</a></li>' +
      "</ul></div>" +
      "<div><h4>Contact</h4><ul>" +
      "<li>" + Fmt.esc(Store.school().phone) + "</li>" +
      "<li>" + Fmt.esc(Store.school().email) + "</li>" +
      "<li>" + Fmt.esc(Store.school().bp) + "</li>" +
      "<li>" + Fmt.esc(Store.school().hours) + "</li>" +
      "</ul></div></div>" +
      '<div class="footer-bottom"><span>© 2026 Lycée Les Palmiers. Tous droits réservés.</span><span>Année scolaire ' + Store.school().year + " · " + Store.school().term + "</span></div>" +
      "</div></footer>"
    );
  }

  function roleCards() {
    const items = [
      { icon: "users", tone: "primary", title: "Parents", text: "Suivez la scolarité de vos enfants en toute sérénité.", points: ["Résultats et bulletins", "Convocations et annonces", "Situation financière", "Profils des enseignants"], href: "#/inscription" },
      { icon: "cap", tone: "green", title: "Enseignants", text: "Tous vos outils pédagogiques au même endroit.", points: ["Saisie des notes", "Emploi du temps", "Progressions et heures", "États financiers des classes"], href: "#/inscription" },
      { icon: "book", tone: "blue", title: "Élèves", text: "Un espace personnel pour suivre sa progression.", points: ["Notes et moyennes", "Emploi du temps", "Annonces du lycée", "Messages reçus"], href: "#/inscription" },
      { icon: "building", tone: "accent", title: "Administration", text: "Pilotage pédagogique, financier et communication.", points: ["Gestion des inscriptions", "Paiements et frais", "Messages et convocations", "Statistiques du lycée"], href: "#/connexion" },
    ];
    return items.map((it) =>
      '<article class="role-card"><span class="role-icon ' + it.tone + '">' + Icon(it.icon, 22) + "</span>" +
      "<h3>" + it.title + "</h3><p>" + it.text + "</p><ul>" +
      it.points.map((p) => "<li>" + Icon("check", 15) + p + "</li>").join("") +
      '</ul><a class="link" href="' + it.href + '">' + (it.href.indexOf("inscription") > -1 ? "Créer mon compte" : "Accéder à l'espace") + " " + Icon("arrowRight", 15) + "</a></article>"
    ).join("");
  }

  Public.home = function () {
    const school = Store.school();
    const news = Store.publicAnnouncements();
    const featured = news.slice(0, 3);
    const children = Store.childrenOf("u-parent1");
    const child = children[0] || Store.students()[0];
    const bulletin = child ? Store.bulletin(child.id, school.term) : null;
    const fin = child ? Store.studentFinancials(child) : null;
    const latestAnnouncement = news.find((n) => n.category === "Communiqué") || news[0];
    const studentsCount = Store.students().length;
    const teachersCount = Store.users().filter((u) => u.role === "teacher").length;

    const user = Store.currentUser();
    const adminEdit = (user && user.role === "admin")
      ? '<div class="container" style="padding-top:12px"><div class="card" style="padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#fffaf2"><div><strong style="color:#8e4526">Mode administration</strong><div class="small muted">Modifiez les textes et informations de la page en un clic.</div></div><button class="btn btn-primary btn-sm" type="button" data-act="openSiteEditor">' + Icon("edit", 15) + ' Modifier la page</button></div></div>'
      : '';

    return (
      '<div class="site-shell">' + header("home") +
      '<main>' + adminEdit +
      '<section class="hero"><div class="container hero-inner">' +
      '<div class="hero-copy">' +
      '<div class="eyebrow">Lycée Les Palmiers · Année ' + school.year + "</div>" +
      '<h1>Une école exigeante,<br><em>des familles connectées.</em></h1>' +
      "<p class=\"hero-lead\">" + Fmt.esc(school.heroText || "R\u00e9sultats scolaires, convocations, paiements, emplois du temps et communication avec l'administration : retrouvez l'essentiel de la vie du lyc\u00e9e dans un espace simple, clair et accessible \u00e0 chacun.") + "</p>" +
      '<div class="hero-actions">' +
      '<a class="btn btn-primary btn-lg" href="#/inscription">' + Icon("user", 18) + " Créer mon compte</a>" +
      '<a class="btn btn-outline btn-lg" href="#/connexion">Accéder à mon espace</a>' +
      "</div>" +
      '<div class="hero-badges">' +
      '<span class="hero-badge">' + Icon("checkCircle", 16) + "<strong>Comptes sécurisés</strong> par profil</span>" +
      '<span class="hero-badge">' + Icon("checkCircle", 16) + "<strong>Notes en ligne</strong> dès le conseil de classe</span>" +
      '<span class="hero-badge">' + Icon("checkCircle", 16) + "<strong>Paiements suivis</strong> en temps réel</span>" +
      "</div></div>" +
      '<div class="hero-art" aria-hidden="true">' +
      '<div class="hero-canvas"></div>' +
      '<div class="float-card result">' +
      '<div class="float-head"><span class="avatar avatar-sm av-0">' + Fmt.initials(child ? Store.studentName(child) : "LP") + '</span><div><div class="float-name">' + (child ? Fmt.esc(Store.studentName(child)) : "Élève") + '</div><div class="float-title">' + (child ? Fmt.esc(Store.className(child.classId)) : "") + '</div></div><span class="badge badge-green float-badge">Bulletin</span></div>' +
      '<div class="mini-row"><span class="mini-label">Moyenne générale</span><span class="mini-note">' + (bulletin && bulletin.average !== null ? Fmt.eight(bulletin.average) : "—") + '<span class="muted" style="font-size:11px;font-family:var(--sans)"> /20</span></span></div>' +
      '<div class="mini-bar"><span style="width:' + (bulletin && bulletin.average ? (bulletin.average / 20) * 100 : 0) + '%"></span></div>' +
      '<div class="mini-row"><span class="mini-label">Rang</span><span class="small strong">' + (bulletin && bulletin.rank ? bulletin.rank + "e / " + bulletin.ranked : "—") + "</span></div>" +
      "</div>" +
      '<div class="float-card announce">' +
      '<div class="mini-label">Dernier communiqué</div>' +
      '<div class="flex" style="gap:9px;margin-top:9px;align-items:flex-start"><span class="tone-accent" style="width:30px;height:30px;border-radius:8px;display:grid;place-items:center;flex:0 0 auto">' + Icon("megaphone", 16) + '</span><div><div class="float-name" style="line-height:1.35">' + Fmt.esc((latestAnnouncement ? latestAnnouncement.title : "Bienvenue au lycée")).slice(0, 54) + '</div><div class="float-title">' + (latestAnnouncement ? Fmt.date(latestAnnouncement.date) : "") + "</div></div></div>" +
      '<div class="float-lines"><span class="float-line w90"></span><span class="float-line w70"></span><span class="float-line w50"></span></div>' +
      '<div class="mini-row"><span class="float-pill">' + Icon("check", 11) + " Publié</span><span class='tiny muted'>Direction</span></div>" +
      "</div>" +
      '<div class="float-card pay">' +
      '<div class="flex" style="gap:9px"><span class="tone-green" style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center">' + Icon("wallet", 17) + '</span><div><div class="float-name">Scolarité</div><div class="float-title">Situation à jour</div></div><span class="float-pill" style="margin-left:auto">' + (fin && fin.balance === 0 ? "Réglé" : "Suivi") + "</span></div>" +
      '<div class="mini-row"><span class="mini-label">Payé</span><span class="small strong">' + (fin ? Fmt.money(fin.paid, false) + " F" : "—") + "</span></div>" +
      '<div class="mini-bar" style="margin-top:8px"><span style="width:' + (fin ? Math.min(100, fin.rate) : 0) + '%"></span></div>' +
      "</div>" +
      '<div class="hero-stamp">Depuis<br>' + school.founded + "<br>l'exigence<br>et l'écoute</div>" +
      "</div></div></section>" +

      '<section class="home-section" id="actualites"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">Vie du lycée</div><h2>Les actualités à la une</h2><p>Les temps forts, les communiqués et les informations utiles aux familles et aux élèves.</p></div>' +
      '<a class="btn btn-outline btn-sm" href="#/actualites">Toutes les actualités ' + Icon("arrowRight", 15) + "</a></div>" +
      '<div class="news-grid">' +
      featured.map((a, i) =>
        '<a class="news-card" href="#/article/' + a.id + '">' + newsCover(a, i) +
        '<div class="news-body"><h3>' + Fmt.esc(a.title) + "</h3><p>" + Fmt.esc(a.excerpt) + "</p>" +
        '<div class="news-meta"><span>' + Fmt.date(a.date) + '</span><span class="link">Lire la suite ' + Icon("arrowRight", 13) + "</span></div></div></a>"
      ).join("") +
      "</div></div></section>" +

      '<section class="home-section alt" id="espaces"><div class="container">' +
      '<div class="section-head center"><div><div class="eyebrow">Un espace pour chacun</div><h2>Chaque membre de la communauté connecté</h2><p>Un compte personnel adapté à votre rôle, pour agir simplement et en toute transparence.</p></div></div>' +
      '<div class="role-grid">' + roleCards() + "</div></div></section>" +

      '<section class="home-section"><div class="container"><div class="band-stats">' +
      '<div class="band-stat"><div class="num">' + studentsCount + '</div><div class="lbl">Élèves inscrits</div></div>' +
      '<div class="band-stat"><div class="num">' + teachersCount + '</div><div class="lbl">Enseignants</div></div>' +
      '<div class="band-stat"><div class="num">' + Store.classes().length + '</div><div class="lbl">Classes ouvertes</div></div>' +
      '<div class="band-stat"><div class="num">' + school.successRate + '<span>%</span></div><div class="lbl">Taux de réussite au baccalauréat</div></div>' +
      "</div></div></section>" +

      '<section class="home-section alt" id="le-lycee"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">Le lycée</div><h2>Des parcours et un accompagnement</h2><p>De la seconde à la terminale, nos classes préparent aux séries littéraires et scientifiques, avec un suivi attentif de chaque élève.</p></div>' +
      '<a class="btn btn-outline btn-sm" href="#/inscription">Rejoindre le lycée</a></div>' +
      '<div class="class-grid">' +
      Store.classes().map((c) => {
        const effectif = Store.classStudents(c.id).length;
        const titulaire = Store.user(c.titulaireId);
        return '<article class="class-card"><div class="flex-between"><h3>' + Fmt.esc(c.name) + '</h3><span class="badge badge-neutral">' + Fmt.esc(c.level) + "</span></div>" +
          '<div class="count">' + effectif + ' <span style="font-size:11px;color:var(--muted);font-family:var(--sans)">élèves</span></div>' +
          '<div class="small muted">' + Fmt.esc(c.room) + "</div>" +
          '<div class="class-foot"><span>Prof. principal</span><span>' + (titulaire ? Fmt.esc(titulaire.name) : "—") + "</span></div></article>";
      }).join("") +
      "</div></div></section>" +

      '<section class="home-section" id="contact"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">Nous joindre</div><h2>Une question, une démarche ?</h2><p>Le secrétariat et la direction sont à votre écoute tout au long de l\'année scolaire.</p></div></div>' +
      '<div class="contact-grid"><div class="card">' +
      '<h3 style="font-family:var(--serif);font-size:24px">' + Fmt.esc(school.name) + "</h3>" +
      '<p class="muted small mt-8">' + Fmt.esc(school.motto) + " · Année scolaire " + Fmt.esc(school.year) + "</p>" +
      '<div class="contact-list">' +
      '<div class="contact-item">' + Icon("pin", 19) + "<div><strong>Adresse</strong><span>" + Fmt.esc(school.address) + "</span></div></div>" +
      '<div class="contact-item">' + Icon("phone", 19) + "<div><strong>Téléphone</strong><span>" + Fmt.esc(school.phone) + "</span></div></div>" +
      '<div class="contact-item">' + Icon("mail", 19) + "<div><strong>E-mail</strong><span>" + Fmt.esc(school.email) + "</span></div></div>" +
      '<div class="contact-item">' + Icon("clock", 19) + "<div><strong>Horaires</strong><span>" + Fmt.esc(school.hours) + "</span></div></div>" +
      "</div>" +
      '<div class="flex gap-8 mt-16"><a class="btn btn-primary" href="#/connexion">Espace parents & élèves</a><a class="btn btn-outline" href="#/actualites">Nos actualités</a></div>' +
      "</div>" +
      '<div class="map-card"><div class="map-pin">' + Icon("pin", 24) + '</div><div class="map-label">' + Fmt.esc(school.name) + ' · Centre-ville</div><div class="map-note">' + Fmt.esc(school.city) + ', Centrafrique</div></div>' +
      "</div></div></section>" +
      "</main>" + footer() + "</div>"
    );
  };

  Public.news = function () {
    const news = Store.publicAnnouncements();
    const first = news[0];
    const rest = news.slice(1);
    return (
      '<div class="site-shell">' + header("news") +
      '<main><section class="page-hero"><div class="container">' +
      '<a class="auth-back" href="#/">' + Icon("arrowLeft", 15) + " Retour à l'accueil</a>" +
      '<div class="eyebrow">Vie du lycée</div><h1>Actualités & communiqués</h1>' +
      "<p>Toute la vie du lycée : événements, informations pédagogiques, communications de la direction et de l'administration.</p>" +
      "</div></section>" +
      '<section class="news-list"><div class="container">' +
      (first
        ? '<a class="news-feature" href="#/article/' + first.id + '">' +
          '<div class="news-cover ' + (CATEGORY_TONE[first.category] || "tone-a") + '" style="min-height:280px"><span class="badge">' + Fmt.esc(first.category) + "</span>" + Icon("megaphone", 80) + "</div>" +
          '<div class="feature-body"><div class="eyebrow">À la une · ' + Fmt.date(first.date) + "</div><h2>" + Fmt.esc(first.title) + "</h2><p>" + Fmt.esc(first.excerpt) + '</p><span class="link">Lire l\'article ' + Icon("arrowRight", 15) + "</span></div></a>"
        : UI.empty("megaphone", "Aucune actualité publiée", "Les prochaines publications de l'établissement apparaîtront ici.")) +
      '<div class="news-grid">' +
      rest.map((a, i) =>
        '<a class="news-card" href="#/article/' + a.id + '">' + newsCover(a, i) +
        '<div class="news-body"><h3>' + Fmt.esc(a.title) + "</h3><p>" + Fmt.esc(a.excerpt) + "</p>" +
        '<div class="news-meta"><span>' + Fmt.date(a.date) + '</span><span class="link">Lire ' + Icon("arrowRight", 13) + "</span></div></div></a>"
      ).join("") +
      "</div></div></section></main>" + footer() + "</div>"
    );
  };

  Public.article = function (id) {
    const a = Store.announcements().find((x) => x.id === id);
    const user = Store.currentUser();
    if (!a) {
      return '<div class="site-shell">' + header("news") + '<main><section class="news-list"><div class="container">' +
        UI.empty("file", "Article introuvable", "Cet article n'existe pas ou n'est plus disponible.", '<a class="btn btn-primary" href="#/actualites">Toutes les actualités</a>') +
        "</div></section></main>" + footer() + "</div>";
    }
    if (a.audience.scope !== "public" && !(user && Store.canSeeAnnouncement(a, user))) {
      return '<div class="site-shell">' + header("news") + '<main><section class="news-list"><div class="container">' +
        UI.empty("lock", "Publication réservée", "Connectez-vous avec votre compte pour consulter cette communication.", '<a class="btn btn-primary" href="#/connexion">Se connecter</a>') +
        "</div></section></main>" + footer() + "</div>";
    }
    const related = Store.publicAnnouncements().filter((x) => x.id !== a.id).slice(0, 3);
    return (
      '<div class="site-shell">' + header("news") +
      '<main><section class="article-page"><div class="container"><div class="article-wrap">' +
      '<a class="auth-back" href="#/actualites">' + Icon("arrowLeft", 15) + " Toutes les actualités</a>" +
      '<div class="announce-top"><span class="badge badge-primary">' + Fmt.esc(a.category) + "</span><span class=\"small muted\">" + Fmt.date(a.date, "long") + "</span></div>" +
      '<h1 style="font-size:clamp(30px,4vw,44px);line-height:1.12">' + Fmt.esc(a.title) + "</h1>" +
      '<div class="article-meta mt-16"><span class="avatar avatar-sm av-2">' + Fmt.initials(Store.userName(a.authorId)) + "</span><span>Publié par " + Fmt.esc(Store.userName(a.authorId)) + "</span><span>·</span><span>" + Fmt.esc(Store.roleLabel((Store.user(a.authorId) || {}).role)) + "</span></div>" +
      '<div class="article-cover ' + (CATEGORY_TONE[a.category] || "tone-a") + '"><div class="news-cover ' + (CATEGORY_TONE[a.category] || "tone-a") + '" style="height:100%">' + Icon("book", 90) + "</div></div>" +
      '<div class="article-body">' + String(a.body || a.excerpt).split("\n\n").map((p) => "<p>" + Fmt.esc(p) + "</p>").join("") + "</div>" +
      '<div class="article-actions"><a class="btn btn-primary" href="#/inscription">Créer un compte parent</a><a class="btn btn-outline" href="#/actualites">Lire d\'autres actualités</a></div>' +
      "</div></div></section>" +
      (related.length
        ? '<section class="home-section alt"><div class="container"><div class="section-head"><div><div class="eyebrow">À lire aussi</div><h2>D\'autres nouvelles du lycée</h2></div></div><div class="news-grid">' +
          related.map((r, i) => '<a class="news-card" href="#/article/' + r.id + '">' + newsCover(r, i) + '<div class="news-body"><h3>' + Fmt.esc(r.title) + "</h3><p>" + Fmt.esc(r.excerpt) + '</p><div class="news-meta"><span>' + Fmt.date(r.date) + '</span><span class="link">Lire ' + Icon("arrowRight", 13) + "</span></div></div></a>").join("") +
          "</div></div></section>"
        : "") +
      "</main>" + footer() + "</div>"
    );
  };

  function authAside() {
    return (
      '<aside class="auth-aside">' +
      '<a class="brand" href="#/"><span class="brand-mark logo-img"><img src="assets/img/logo.png" alt="Logo Lycée Les Palmiers"></span><span class="brand-text"><strong>Lycée Les Palmiers</strong><small>' + Fmt.esc(Store.school().city) + ' · Centrafrique</small></span></a>' +
      '<div class="auth-quote"><div class="eyebrow">Espace personnel</div>' +
      "<h1>La scolarité de votre enfant, à portée de main.</h1>" +
      "<p>Un seul espace pour suivre les résultats, les convocations, les paiements et rester en lien avec les équipes du lycée.</p>" +
      '<div class="auth-points">' +
      '<div class="auth-point">' + Icon("checkCircle", 17) + "<span>Notes, bulletins et appréciations des professeurs</span></div>" +
      '<div class="auth-point">' + Icon("checkCircle", 17) + "<span>Annonces, communiqués et convocations de l'administration</span></div>" +
      '<div class="auth-point">' + Icon("checkCircle", 17) + "<span>Situation financière et reçus de scolarité</span></div>" +
      '<div class="auth-point">' + Icon("checkCircle", 17) + "<span>Coordonnées et disponibilités des enseignants</span></div>" +
      "</div></div>" +
      '<div class="auth-foot"><span>Année scolaire ' + Store.school().year + "</span><span>" + Store.school().phone + "</span></div></aside>"
    );
  }

    Public.login = function () {
    return (
      '<div class="auth-page">' + authAside() +
      '<main class="auth-main"><div class="auth-card">' +
      '<a class="brand" href="#/"><span class="brand-mark logo-img"><img src="assets/img/logo.png" alt="Logo Lyc\u00e9e Les Palmiers"></span><span class="brand-text"><strong>Lyc\u00e9e Les Palmiers</strong><small>Espace personnel</small></span></a>' +
      '<a class="auth-back" href="#/">' + Icon("arrowLeft", 15) + " Retour au site</a>" +
      "<h2>Bon retour parmi nous</h2>" +
      '<p class="auth-sub">Connectez-vous pour acc\u00e9der \u00e0 votre espace personnel.</p>' +
      '<div class="card"><form data-form="login" novalidate>' +
      UI.field({ label: "Adresse e-mail", name: "email", type: "email", placeholder: "vous@exemple.com", required: true, attrs: 'autocomplete="email"' }) +
      UI.field({ label: "Mot de passe", name: "password", type: "password", placeholder: "Votre mot de passe", required: true, attrs: 'autocomplete="current-password"' }) +
      '<div class="flex-between mb-16"><label class="check-line" style="margin:0"><input type="checkbox" name="remember" checked> <span>Se souvenir de moi</span></label><span class="tiny muted">Acc\u00e8s s\u00e9curis\u00e9</span></div>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit">' + Icon("lock", 17) + " Se connecter</button>" +
      '<div class="auth-switch">Pas encore de compte ? <a href="#/inscription">Cr\u00e9er un compte</a></div>' +
      "</form></div>" +
      '<div class="auth-switch"><a href="#/">Accueil</a> \u00b7 <a href="#/actualites">Actualit\u00e9s</a> \u00b7 <a href="#/#contact">Contact</a></div>' +
      "</div></main></div>"
    );
  };

  const SIGNUP_ROLES = ["parent", "student", "teacher", "secretary", "studies", "staff", "admin"];
  const SUBJECT_FOR_ROLE = {
    parent: { title: "Compte parent", text: "Renseignez le matricule de votre enfant pour l'associer à votre compte.", icon: "users" },
    student: { title: "Compte élève", text: "Utilisez le matricule figurant sur votre carnet de correspondance.", icon: "cap" },
    teacher: { title: "Compte enseignant", text: "Indiquez votre matière principale et les classes que vous prenez en charge.", icon: "book" },
    secretary: { title: "Compte secrétariat", text: "La demande sera vérifiée par l'administration avant l'activation de l'accès.", icon: "users" },
    studies: { title: "Compte direction des études", text: "La demande sera vérifiée par l'administration avant l'activation de l'accès.", icon: "book" },
    staff: { title: "Compte personnel administratif", text: "La demande sera vérifiée par l'administration avant l'activation de l'accès.", icon: "user" },
    admin: { title: "Compte administrateur", text: "La demande doit être approuvée par un administrateur. Les droits restent bloqués jusque-là.", icon: "shield" },
  };

  Public.signup = function () {
    const role = SIGNUP_ROLES.includes(App.state.signupRole) ? App.state.signupRole : "parent";
    const info = SUBJECT_FOR_ROLE[role];
    const subjects = Store.subjects().map((s) => ({ value: s.id, label: s.name }));
    const classChecks = Store.classes().map((c) =>
      '<label class="check-line"><input type="checkbox" name="classes[]" value="' + c.id + '"> <span>' + Fmt.esc(c.name) + "</span></label>"
    ).join("");
    return (
      '<div class="auth-page">' + authAside() +
      '<main class="auth-main"><div class="auth-card" style="width:min(510px,100%)">' +
      '<a class="brand" href="#/"><span class="brand-mark logo-img"><img src="assets/img/logo.png" alt="Logo Lycée Les Palmiers"></span><span class="brand-text"><strong>Lycée Les Palmiers</strong><small>Création de compte</small></span></a>' +
      '<a class="auth-back" href="#/">' + Icon("arrowLeft", 15) + " Retour au site</a>" +
      "<h2>Créer votre compte</h2>" +
      '<p class="auth-sub">Choisissez votre profil, puis complétez vos informations.</p>' +
      '<div class="role-picker">' +
      SIGNUP_ROLES.map((r) =>
        '<button type="button" class="role-opt' + (r === role ? " active" : "") + '" data-act="pickSignupRole" data-role="' + r + '">' + Store.roleLabel(r) + "</button>"
      ).join("") +
      '<button type="button" class="role-opt" disabled title="Compte protégé, créé uniquement par la Direction">Directeur (protégé)</button>' +
      "</div>" +
      '<div class="alert alert-info mt-12">' + Icon("shield", 16) + '<div>Parents, élèves et enseignants peuvent créer leur compte directement. Les comptes Secrétariat, Études, Personnel et Administration restent en attente de validation avant tout accès. Le compte Directeur est protégé.</div></div>' +
      '<div class="card"><div class="flex gap-12 mb-16"><span class="tone-primary" style="width:38px;height:38px;border-radius:10px;display:grid;place-items:center;flex:0 0 auto">' + Icon(info.icon, 20) + "</span><div><strong style=\"font-size:13.5px\">" + info.title + '</strong><div class="tiny muted">' + info.text + "</div></div></div>" +
      '<form data-form="signup" novalidate>' +
      '<div class="form-grid">' +
      UI.field({ label: "Nom complet", name: "name", placeholder: "Prénom et nom", required: true, cls: "full" }) +
      UI.field({ label: "Adresse e-mail", name: "email", type: "email", placeholder: "vous@exemple.com", required: true }) +
      UI.field({ label: "Téléphone", name: "phone", type: "tel", placeholder: "+236 ..." }) +
      UI.field({ label: "Mot de passe", name: "password", type: "password", placeholder: "6 caractères minimum", required: true }) +
      UI.field({ label: "Confirmer le mot de passe", name: "confirm", type: "password", placeholder: "Répétez le mot de passe", required: true }) +
      "</div>" +
      '<div class="signup-extra">' +
      (role === "parent"
        ? UI.field({ label: "Matricule de votre enfant (facultatif)", name: "matricule", placeholder: "LP26-0101", hint: "L'association peut être finalisée par le secrétariat si vous ne l'avez pas sous la main." })
        : role === "student"
          ? UI.field({ label: "Votre matricule", name: "matricule", placeholder: "LP26-0101", required: true, hint: "Il figure sur votre carnet de correspondance." })
          : role === "teacher"
            ? UI.field({ label: "Matière principale", name: "subjectId", type: "select", options: subjects, placeholder: "Choisir une matière", required: true }) +
              '<div><div class="label mb-8">Classes prises en charge</div><div class="grid cols-2" style="gap:0 12px">' + classChecks + "</div></div>"
            : '<div class="tiny muted">Aucune information supplémentaire n’est requise pour la demande. L’administration vérifiera votre fonction.</div>'
      ) +
      "</div>" +
      '<label class="check-line"><input type="checkbox" name="terms" required> <span>J\'accepte le règlement intérieur et la politique de confidentialité de l\'établissement.</span></label>' +
      '<button class="btn btn-primary btn-block btn-lg mt-16" type="submit">' + Icon("user", 17) + " Créer mon compte</button>" +
      '<div class="auth-switch">Déjà un compte ? <a href="#/connexion">Se connecter</a></div>' +
      "</form></div>" +
      "<div class=\"auth-switch\">Les demandes pour les rôles administratifs doivent être validées avant l'activation du compte. Le compte du Directeur reste protégé.</div>" +
      "</div></main></div>"
    );
  };

  App.act("pickSignupRole", function (el) {
    const role = el.dataset.role;
    if (!SIGNUP_ROLES.includes(role)) return;
    App.state.signupRole = role;
    App.refresh();
  });

  App.act("toggleSiteNav", function () {
    const header = document.getElementById("site-header");
    if (header) header.classList.toggle("nav-open");
  });

    App.form("login", function (data) {
    const res = Store.login(data.email, data.password);
    if (!res.ok) { UI.toast(res.error, "error"); return; }
    UI.toast("Bienvenue, " + Fmt.firstName(res.user.name) + ".");
    location.hash = "#/app";
  });

  App.form("signup", function (data) {
    const role = SIGNUP_ROLES.includes(App.state.signupRole) ? App.state.signupRole : "parent";
    if (!data.name || data.name.trim().length < 3) return UI.toast("Indiquez votre nom complet.", "error");
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return UI.toast("Adresse e-mail invalide.", "error");
    if (!data.password || data.password.length < 6) return UI.toast("Le mot de passe doit contenir au moins 6 caractères.", "error");
    if (data.password !== data.confirm) return UI.toast("Les mots de passe ne correspondent pas.", "error");
    if (!data.terms) return UI.toast("Veuillez accepter le règlement intérieur.", "error");
    if (Store.users().some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase())) return UI.toast("Cette adresse e-mail est déjà utilisée.", "error");

    let student = null;
    if (role === "parent" || role === "student") {
      if (data.matricule) {
        student = Store.students().find((s) => String(s.matricule).toLowerCase() === String(data.matricule).trim().toLowerCase());
        if (!student) return UI.toast("Matricule introuvable. Vérifiez auprès du secrétariat.", "error");
      } else if (role === "student") {
        return UI.toast("Le matricule est obligatoire pour un compte élève.", "error");
      }
      if (role === "student" && student && Store.users().some((u) => u.studentId === student.id)) {
        return UI.toast("Un compte élève existe déjà pour ce matricule.", "error");
      }
    }
    if (role === "teacher" && !data.subjectId) return UI.toast("Choisissez votre matière principale.", "error");

    const requiresApproval = !["parent", "student", "teacher"].includes(role);
    const created = Store.createUser({
      name: data.name.trim(), email: data.email.trim(), phone: data.phone || "", password: data.password,
      role: role, title: role === "parent" ? "Parent d'élève" : role === "student" ? "Élève" : role === "teacher" ? "Enseignant" : Store.roleLabel(role),
      subjectId: role === "teacher" ? data.subjectId : null, classes: role === "teacher" ? data.classes : [],
      rate: role === "teacher" ? 4000 : 0, studentId: role === "student" && student ? student.id : null,
      active: !requiresApproval, pendingApproval: requiresApproval,
      deny: requiresApproval ? Store.FEATURES.map((f) => f.key) : [], grant: [],
    });
    if (!created.ok) return UI.toast(created.error, "error");
    if (role === "parent" && student) {
      Store.updateStudent(student.id, { parentIds: Util.unique([...(student.parentIds || []), created.user.id]) }, created.user.id);
    }
    if (requiresApproval) {
      UI.toast("Demande envoyée. Votre compte sera accessible après validation par l'administration.", "info");
      App.state.signupRole = "parent";
      location.hash = "#/connexion";
      return;
    }
    const login = Store.login(data.email, data.password);
    if (!login.ok) return UI.toast(login.error, "error");
    UI.toast("Votre compte a bien été créé. Bienvenue !");
    location.hash = "#/app";
  });

  window.Public = Public;
})();
