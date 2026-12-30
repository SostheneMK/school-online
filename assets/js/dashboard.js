/* Coquille de l'espace connecté, tableaux de bord, bulletin et profil. */
(function () {
  "use strict";

  window.Views = window.Views || {};
  window.Widgets = window.Widgets || {};
  const Views = window.Views;

  const pathNow = () => (location.hash.replace(/^#/, "") || "/app/overview");

  function shortMoney(n) {
    const v = Number(n) || 0;
    if (v >= 1000000) return (Math.round(v / 100000) / 10).toLocaleString("fr-FR") + " M";
    if (v >= 1000) return Math.round(v / 1000).toLocaleString("fr-FR") + " k";
    return Math.round(v).toLocaleString("fr-FR");
  }

  function todayLabel() {
    return Fmt.date(new Date().toISOString(), "long");
  }

  function navItem(route, label, icon, perm, count) {
    const user = Store.currentUser();
    if (perm && !Store.can(user, perm)) return null;
    return { route, label, icon, count: count || 0 };
  }

  function navFor(user) {
    const n = Store.notifications(user);
    const groups = [];
    const push = (title, items) => {
      const list = items.filter(Boolean);
      if (list.length) groups.push({ title, items: list });
    };

    if (user.role === "parent") {
      push("Ma famille", [
        navItem("/app", "Tableau de bord", "home"),
        navItem("/app/children", "Mes enfants", "users"),
        navItem("/app/teachers", "Corps enseignant", "book"),
        navItem("/app/finance", "Situation financière", "wallet"),
      ]);
      push("Communication", [
        navItem("/app/announcements", "Annonces & communiqués", "megaphone", "announcements.view", n.announcements),
        navItem("/app/communication/messages", "Messagerie", "mail", "messages.send", n.messages),
        navItem("/app/communication/convocations", "Convocations", "calendarCheck", "convocations.create", n.convocations),
      ]);
    } else if (user.role === "student") {
      const st = Store.student(user.studentId);
      push("Ma scolarité", [
        navItem("/app", "Tableau de bord", "home"),
        navItem("/app/bulletin/" + (st ? st.id : ""), "Mon bulletin", "award", "notes.view"),
        navItem("/app/timetable", "Emploi du temps", "calendar", "timetable.view"),
      ]);
      push("Communication", [
        navItem("/app/announcements", "Annonces", "megaphone", "announcements.view", n.announcements),
        navItem("/app/communication/messages", "Messagerie", "mail", null, n.messages),
        navItem("/app/communication/convocations", "Convocations", "calendarCheck", null, n.convocations),
      ]);
    } else if (user.role === "teacher") {
      push("Pilotage", [navItem("/app", "Tableau de bord", "home")]);
      push("Pédagogie", [
        navItem("/app/classes", "Mes classes", "users", "students.view"),
        navItem("/app/notes", "Notes & évaluations", "edit", "notes.edit"),
        navItem("/app/timetable", "Emploi du temps", "calendar", "timetable.view"),
        navItem("/app/progressions", "Progressions", "chart", "progressions.manage"),
        navItem("/app/hours", "Heures & émoluments", "clock", "hours.declare"),
        navItem("/app/finance", "Finances des classes", "wallet", "finance.view"),
      ]);
      push("Communication", [
        navItem("/app/announcements", "Annonces", "megaphone", "announcements.view", n.announcements),
        navItem("/app/communication/messages", "Messagerie", "mail", "messages.send", n.messages),
        navItem("/app/communication/convocations", "Convocations", "calendarCheck", null, n.convocations),
      ]);
    } else if (user.role === "director") {
      push("Pilotage", [
        navItem("/app", "Tableau de bord", "home"),
        navItem("/app/reports", "Rapports & statistiques", "chart", "finance.view"),
      ]);
      push("Communauté", [
        navItem("/app/teachers", "Enseignants", "book", "teachers.view"),
        navItem("/app/students", "Élèves & inscriptions", "cap", "students.view"),
        navItem("/app/notes", "Notes & résultats", "award", "notes.view"),
      ]);
      push("Finances", [
        navItem("/app/payments", "Paiements", "wallet", "payments.view"),
        navItem("/app/fees", "Frais de scolarité", "receipt", "fees.manage"),
      ]);
      push("Communication", [
        navItem("/app/communication/messages", "Messagerie", "mail", "messages.send", n.messages),
        navItem("/app/communication/convocations", "Convocations", "calendarCheck", "convocations.create", n.convocations),
        navItem("/app/announcements", "Annonces & communiqués", "megaphone", "announcements.publish", n.announcements),
      ]);
      push("Système", [navItem("/app/audit", "Journal d'audit", "shield", "audit.view")]);
    } else if (user.role === "secretary") {
      push("Secrétariat", [
        navItem("/app", "Tableau de bord", "home"),
        navItem("/app/payments", "Encaissements", "wallet", "payments.view"),
        navItem("/app/students", "Élèves & inscriptions", "cap", "students.view"),
        navItem("/app/notes", "Résultats", "award", "notes.view"),
      ]);
      push("Communication", [
        navItem("/app/communication/messages", "Messagerie", "mail", "messages.send", n.messages),
        navItem("/app/communication/convocations", "Convocations", "calendarCheck", "convocations.create", n.convocations),
        navItem("/app/announcements", "Annonces", "megaphone", "announcements.view", n.announcements),
      ]);
    } else if (user.role === "studies") {
      push("Pilotage pédagogique", [
        navItem("/app", "Tableau de bord", "home"),
        navItem("/app/students", "Élèves", "cap", "students.view"),
        navItem("/app/teachers", "Enseignants", "book", "teachers.view"),
        navItem("/app/notes", "Notes & bulletins", "award", "notes.view"),
        navItem("/app/timetable", "Emplois du temps", "calendar", "timetable.manage"),
        navItem("/app/progression-review", "Contrôle des progressions", "chart", "progressions.validate"),
      ]);
      push("Communication", [
        navItem("/app/announcements", "Annonces & communiqués", "megaphone", "announcements.publish", n.announcements),
        navItem("/app/communication/messages", "Messagerie", "mail", "messages.send", n.messages),
        navItem("/app/communication/convocations", "Convocations", "calendarCheck", "convocations.create", n.convocations),
      ]);
    } else if (user.role === "admin") {
      push("Administration", [
        navItem("/app", "Tableau de bord", "home"),
        navItem("/app/users", "Utilisateurs & droits", "users", "users.manage"),
        navItem("/app/settings", "Paramètres du lycée", "settings", "settings.manage"),
        navItem("/app/payments", "Paiements (lecture)", "wallet", "payments.view"),
        navItem("/app/audit", "Journal d'audit", "shield", "audit.view"),
      ]);
      push("Communication", [
        navItem("/app/announcements", "Annonces", "megaphone", "announcements.publish", n.announcements),
        navItem("/app/communication/messages", "Messagerie", "mail", "messages.send", n.messages),
      ]);
    } else if (user.role === "staff") {
      push("Vie scolaire", [
        navItem("/app", "Tableau de bord", "home"),
        navItem("/app/students", "Élèves", "cap", "students.view"),
        navItem("/app/timetable", "Emploi du temps", "calendar", "timetable.view"),
      ]);
      push("Communication", [
        navItem("/app/announcements", "Annonces", "megaphone", "announcements.view", n.announcements),
        navItem("/app/communication/messages", "Messagerie", "mail", "messages.send", n.messages),
      ]);
    } else {
      push("Mon espace", [navItem("/app", "Tableau de bord", "home")]);
    }
    push("Compte", [navItem("/app/profile", "Mon profil", "user")]);
    return groups;
  }

  function sidebar(user) {
    const groups = navFor(user);
    const current = pathNow();
    const normalized = current === "/app" ? "/app/overview" : current;
    return (
      '<aside class="sidebar" aria-label="Navigation de l\'espace">' +
      '<div class="side-brand"><a class="brand" href="#/app"><span class="brand-mark logo-img"><img src="assets/img/logo.png" alt="Logo Lycée Les Palmiers"></span>' +
      '<span class="brand-text"><strong>Les Palmiers</strong><small>Espace ' + Store.roleLabel(user.role) + "</small></span></a></div>" +
      '<div class="side-scroll">' +
      groups.map((g) =>
        '<div class="nav-group"><div class="nav-group-label">' + g.title + "</div>" +
        g.items.map((it) => {
          const active = it.route === normalized || (it.route === "/app" && normalized === "/app/overview");
          return '<a class="nav-link' + (active ? " active" : "") + '" href="#' + it.route + '">' + Icon(it.icon, 18) +
            "<span>" + it.label + "</span>" + (it.count ? '<span class="nav-badge">' + it.count + "</span>" : "") + "</a>";
        }).join("") +
        "</div>"
      ).join("") +
      "</div>" +
      '<div class="side-user">' + UI.userAvatar(user, { size: "md" }) +
      '<div class="meta"><strong>' + Fmt.esc(user.name) + "</strong><span>" + Store.roleLabel(user.role) + "</span></div>" +
      '<button class="icon-btn" type="button" data-act="logout" title="Se déconnecter" aria-label="Se déconnecter">' + Icon("logout", 18) + "</button></div>" +
      "</aside>"
    );
  }

  function toneForName(name) {
    let h = 0;
    String(name || "").split("").forEach((c) => { h = (h * 31 + c.charCodeAt(0)) % 997; });
    return h % 6;
  }

  function topbar(user) {
    const n = Store.notifications(user);
    return (
      '<header class="topbar">' +
      '<div class="topbar-left"><button class="icon-btn only-mobile" type="button" data-act="toggleSidebar" aria-label="Ouvrir le menu">' + Icon("menu", 22) + "</button>" +
      '<div class="topbar-title"><span>Espace ' + Store.roleLabel(user.role) + '</span><span class="sep">·</span><span class="crumb-page">' + Store.school().year + "</span></div></div>" +
      '<div class="topbar-right"><span class="term-pill"><span class="dot"></span>' + Store.school().term + "</span>" +
      '<a class="icon-btn bell-wrap" href="#/app/communication/messages" title="Notifications" aria-label="Notifications">' + Icon("bell", 20) +
      (n.total ? '<span class="bell-count">' + (n.total > 9 ? "9+" : n.total) + "</span>" : "") + "</a>" +
      '<details class="user-menu"><summary>' + UI.userAvatar(user, { size: "md" }) +
      '<div class="who"><strong>' + Fmt.esc(user.name) + "</strong><span>" + Store.roleLabel(user.role) + "</span></div>" + Icon("chevronDown", 15) + "</summary>" +
      '<div class="user-pop"><div class="pop-head"><strong>' + Fmt.esc(user.name) + "</strong><span>" + Fmt.esc(user.email) + "</span></div>" +
      '<a href="#/app/profile">' + Icon("user", 16) + " Mon profil</a>" +
      '<a href="#/app/communication/messages">' + Icon("mail", 16) + " Messagerie" + (n.messages ? ' <span class="nav-badge" style="margin-left:auto">' + n.messages + "</span>" : "") + "</a>" +
      '<button type="button" class="danger" data-act="logout">' + Icon("logout", 16) + " Se déconnecter</button></div></details>" +
      "</div></header>"
    );
  }

  App.renderApp = function (view, param) {
    const user = Store.currentUser();
    const renderer = App.views[view] || App.views.notfound;
    const content = renderer(user, param);
    return (
      '<div class="app" id="app">' + sidebar(user) +
      '<div class="scrim" data-act="closeSidebar"></div>' +
      '<div class="app-main">' + topbar(user) +
      '<main class="content" id="view">' + content + "</main></div></div>"
    );
  };

  const TITLES = {
    overview: "Tableau de bord", children: "Mes enfants", child: "Dossier de l'élève", teachers: "Corps enseignant",
    finance: "Situation financière", classes: "Mes classes", notes: "Notes & bulletins", timetable: "Emploi du temps",
    progressions: "Progressions", "progression-review": "Contrôle des progressions", hours: "Heures & émoluments",
    announcements: "Annonces & communiqués", communication: "Communication", profile: "Mon profil",
    bulletin: "Bulletin scolaire", payments: "Paiements", fees: "Frais de scolarité", students: "Élèves & inscriptions",
    users: "Utilisateurs & droits", settings: "Paramètres du lycée", audit: "Journal d'audit",
    reports: "Rapports & statistiques", notfound: "Page introuvable",
  };
  App.pageTitle = function (view) { return TITLES[view] || "Mon espace"; };

  /* ----------------------------- Helpers vues ----------------------------- */
  function stat(label, value, sub, icon, tone) {
    return UI.stat({ label, value, sub, icon, tone });
  }

  function studentCell(st, sub) {
    return '<div class="cell-main"><span class="avatar avatar-sm av-' + toneForName(st.firstName + st.lastName) + '">' + Fmt.initials(st.firstName + " " + st.lastName) + "</span>" +
      "<div class=\"meta\"><strong>" + Fmt.esc(Store.studentName(st)) + "</strong><span>" + Fmt.esc(sub !== undefined ? sub : st.matricule) + "</span></div></div>";
  }
  Widgets.studentCell = studentCell;

  function moneyCell(v, strong) {
    return '<span class="' + (strong ? "strong" : "") + '" style="font-variant-numeric:tabular-nums;white-space:nowrap">' + Fmt.money(v) + "</span>";
  }
  Widgets.moneyCell = moneyCell;

  function bulletinFor(st) {
    return Store.bulletin(st.id, Store.school().term);
  }

  function avgClass(avg) {
    if (avg === null || avg === undefined) return "avg-none";
    if (avg >= 14) return "avg-good";
    if (avg >= 10) return "avg-mid";
    return "avg-low";
  }

  function classChip(st) {
    return '<span class="tag">' + Fmt.esc(Store.className(st.classId)) + "</span>";
  }

  function announceMini(a) {
    const unread = a.audience.scope !== "public" && !(a.seenBy || []).includes((Store.currentUser() || {}).id);
    return '<div class="list-line"><span class="tone-' + (a.category === "Communiqué" ? "accent" : "primary") + '" style="width:34px;height:34px;border-radius:9px;display:grid;place-items:center;flex:0 0 auto">' +
      Icon(a.category === "Communiqué" ? "megaphone" : "file", 17) + "</span>" +
      '<div class="meta"><strong>' + (unread ? '<span class="dot-unread" style="margin-right:6px"></span>' : "") + Fmt.esc(a.title) + "</strong><span>" + Fmt.esc(a.category) + " · " + Fmt.date(a.date) + "</span></div>" +
      '<button class="icon-btn" type="button" data-act="readAnnouncement" data-id="' + a.id + '" title="Lire">' + Icon("arrowRight", 17) + "</button></div>";
  }

  function convocationMini(c) {
    return '<div class="list-line"><span class="tone-blue" style="width:34px;height:34px;border-radius:9px;display:grid;place-items:center;flex:0 0 auto">' + Icon("calendarCheck", 17) + "</span>" +
      '<div class="meta"><strong>' + Fmt.esc(c.motif) + '</strong><span>' + Fmt.date(c.date) + " · " + Fmt.esc(c.time) + "</span></div>" +
      '<button class="btn btn-sm btn-soft" type="button" data-act="readConvocation" data-id="' + c.id + '">Voir</button></div>';
  }

  function childCard(st) {
    const b = bulletinFor(st);
    const fin = Store.studentFinancials(st);
    return '<article class="child-card">' +
      '<div class="child-top"><span class="avatar avatar-lg av-' + toneForName(st.firstName + st.lastName) + '">' + Fmt.initials(st.firstName + " " + st.lastName) + "</span>" +
      '<div class="meta"><h3>' + Fmt.esc(Store.studentName(st)) + "</h3><span>" + Fmt.esc(Store.className(st.classId)) + " · " + Fmt.esc(st.matricule) + "</span></div>" +
      UI.statusBadge(st.status) + "</div>" +
      '<div class="child-chips"><span class="chip">' + Icon("award", 14) + " Moyenne <strong>" + (b.average !== null ? Fmt.eight(b.average) + "/20" : "—") + "</strong></span>" +
      (b.rank ? '<span class="chip">' + Icon("chart", 14) + " " + b.rank + "e / " + b.ranked + "</span>" : "") +
      '<span class="chip">' + Icon("wallet", 14) + " Solde " + Fmt.money(fin.balance, false) + "</span></div>" +
      '<div class="child-actions"><a class="btn btn-sm btn-primary" href="#/app/bulletin/' + st.id + '">' + Icon("award", 15) + " Bulletin</a>" +
      '<a class="btn btn-sm btn-outline" href="#/app/child/' + st.id + '">Dossier complet</a></div></article>';
  }

  function financeChart() {
    const data = Store.monthlyRevenue(6);
    const max = Math.max.apply(null, data.map((d) => d.total).concat([1]));
    return '<div class="revenue-chart">' + data.map((d) =>
      '<div class="rev-col"><div class="rev-bar-wrap"><div class="rev-bar" style="height:' + Math.max(3, (d.total / max) * 100) + '%">' +
      '<span class="rev-val">' + shortMoney(d.total) + "</span></div></div>" +
      '<div class="rev-label">' + d.label + "</div></div>"
    ).join("") + "</div>";
  }

  function methodDonut() {
    const methods = Store.methodTotals();
    const colors = ["#b05a35", "#3c7259", "#d99a43"];
    let cursor = 0;
    const segments = methods.map((m, i) => {
      const start = cursor;
      cursor += m.pct;
      return colors[i] + " " + start + "% " + Math.max(start, cursor) + "%";
    });
    const total = methods.reduce((s, m) => s + m.amount, 0);
    return '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(' + segments.join(",") + ')">' +
      '<div class="donut-center"><div><strong>' + shortMoney(total) + "</strong>FCFA encaissés</div></div></div>" +
      '<div class="legend">' + methods.map((m, i) =>
        '<div class="legend-item"><span class="legend-dot" style="background:' + colors[i] + '"></span>' + m.method +
        '<span class="legend-amount">' + Fmt.money(m.amount, false) + " F</span></div>"
      ).join("") + "</div></div>";
  }

  function quickActions(items) {
    return '<div class="quick-grid">' + items.map((it) =>
      '<a class="quick-action" href="#' + it.route + '">' + Icon(it.icon, 18) + it.label + "</a>"
    ).join("") + "</div>";
  }

  function paymentRow(p) {
    const st = Store.student(p.studentId);
    return "<tr><td>" + (st ? studentCell(st, new Date(p.date + "T12:00:00").toLocaleDateString("fr-FR")) : "—") + "</td>" +
      '<td><span class="small">' + Fmt.esc(p.label) + '</span><div class="tiny muted">' + Fmt.esc(p.reference) + "</div></td>" +
      '<td class="num">' + Fmt.money(p.amount) + "</td>" +
      '<td><span class="tag">' + Fmt.esc(p.method) + "</span></td>" +
      "<td>" + (p.status === "cancelled" ? UI.badge("Annulé", "red") : UI.badge("Validé", "green")) + "</td>" +
      '<td class="actions"><button class="icon-btn" type="button" data-act="showReceipt" data-id="' + p.id + '" title="Voir le reçu">' + Icon("receipt", 17) + "</button></td></tr>";
  }
  Widgets.paymentRow = paymentRow;
  Widgets.toneForName = toneForName;
  Widgets.avgClass = avgClass;
  Widgets.classChip = classChip;
  Widgets.announceMini = announceMini;
  Widgets.childCard = childCard;

  /* ------------------------------ Tableau de bord -------------------------- */
  Views.overview = function (user) {
    const actions = '<a class="btn btn-outline btn-sm" href="#/app/communication/messages">' + Icon("mail", 16) + " Messages</a>";
    let html = "";

    if (user.role === "parent") {
      const kids = Store.childrenOf(user.id);
      const bulletins = kids.map((k) => bulletinFor(k)).filter((b) => b && b.average !== null);
      const avg = bulletins.length ? bulletins.reduce((s, b) => s + b.average, 0) / bulletins.length : null;
      const due = kids.reduce((s, k) => s + Store.studentFinancials(k).balance, 0);
      const convocs = Store.convocationsFor(user).filter((c) => !(c.ackBy || []).includes(user.id));
      const anns = Store.announcementsFor(user).slice(0, 4);
      html =
        UI.pageHead("Bonjour " + Fmt.esc(Fmt.firstName(user.name)) + " 👋", "Voici l'essentiel de la scolarité de " + (kids.length > 1 ? "vos enfants" : "votre enfant") + " — " + todayLabel() + ".", actions) +
        '<div class="stat-grid">' +
        stat("Enfants suivis", kids.length, kids.map((k) => Fmt.esc(Fmt.firstName(k.firstName))).join(" · ") || "Aucun enfant associé", "users", "primary") +
        stat("Moyenne générale", avg !== null ? Fmt.eight(avg) + '<small> /20</small>' : "—", "Trimestre en cours", "award", "green") +
        stat("Solde à régler", Fmt.money(due), due > 0 ? "Voir la situation financière" : "Situation à jour", "wallet", due > 0 ? "accent" : "green") +
        stat("À consulter", Store.notifications(user).total, convocs.length + " convocation(s) en attente", "bell", "blue") +
        "</div>" +
        (kids.length
          ? '<div class="child-grid">' + kids.map(childCard).join("") + "</div>"
          : '<div class="card">' + UI.empty("users", "Aucun enfant associé à votre compte", "Communiquez votre matricule au secrétariat pour associer le dossier de votre enfant.", '<a class="btn btn-primary btn-sm" href="#/app/profile">Mon profil</a>') + "</div>") +
        '<div class="grid cols-2 mt-24"><section class="card">' +
        UI.cardHead("Dernières annonces", '<a class="link" href="#/app/announcements">Tout voir ' + Icon("arrowRight", 14) + "</a>") +
        (anns.length ? anns.map(announceMini).join("") : UI.empty("megaphone", "Aucune annonce", "Les communications du lycée apparaîtront ici.")) +
        "</section><section class=\"card\">" +
        UI.cardHead("Convocations", '<a class="link" href="#/app/communication/convocations">Mes convocations ' + Icon("arrowRight", 14) + "</a>") +
        (convocs.length ? convocs.slice(0, 4).map(convocationMini).join("") : UI.empty("calendarCheck", "Aucune convocation en attente", "Vous êtes à jour de vos rendez-vous.")) +
        "</section></div>";
    } else if (user.role === "student") {
      const st = Store.student(user.studentId);
      const b = st ? bulletinFor(st) : null;
      const rows = st ? Store.subjectAverages(st.id, Store.school().term).slice(0, 6) : [];
      const convocs = Store.convocationsFor(user).filter((c) => !(c.ackBy || []).includes(user.id));
      const today = new Date().getDay() === 0 ? 0 : new Date().getDay() - 1;
      const courses = st ? Store.timetableForClass(st.classId).filter((e) => e.day === today) : [];
      html =
        UI.pageHead("Bonjour " + Fmt.esc(Fmt.firstName(user.name)), (st ? Fmt.esc(Store.className(st.classId)) + " · " + Fmt.esc(st.matricule) : "") + " — " + todayLabel(), actions) +
        '<div class="stat-grid">' +
        stat("Moyenne générale", b && b.average !== null ? Fmt.eight(b.average) + '<small> /20</small>' : "—", "Trimestre 1", "award", "green") +
        stat("Rang en classe", b && b.rank ? b.rank + "<small>e/" + b.ranked + "</small>" : "—", "Sur " + (b ? b.classSize : 0) + " élèves", "chart", "blue") +
        stat("Moyenne de classe", b && b.classAverage !== null ? Fmt.eight(b.classAverage) + '<small> /20</small>' : "—", "À titre indicatif", "users", "purple") +
        stat("À consulter", Store.notifications(user).total, convocs.length + " convocation(s)", "bell", "accent") +
        "</div>" +
        '<div class="grid cols-2-1 mt-24">' +
        '<section class="card">' + UI.cardHead("Mes résultats par matière", '<a class="link" href="#/app/bulletin/' + (st ? st.id : "") + '">Mon bulletin ' + Icon("arrowRight", 14) + "</a>") +
        (rows.length ? rows.map((r) =>
          '<div class="subject-progress"><span class="name">' + Fmt.esc(r.subject.name) + "</span>" + UI.progress(r.average * 5, r.average >= 10 ? "green" : "red", true) +
          '<span class="pct">' + Fmt.eight(r.average) + "</span></div>"
        ).join("") + '<div class="hint mt-8">Les moyennes sont calculées sur les devoirs et compositions du trimestre.</div>' : UI.empty("award", "Notes en attente de publication", "Vos résultats apparaîtront ici dès la saisie de vos professeurs.")) +
        "</section>" +
        '<section class="card">' + UI.cardHead("Cours aujourd\'hui") +
        (courses.length
          ? '<div class="mini-list">' + courses.map((c) => '<div class="mini-item"><span class="tag">' + c.start + "</span><div class=\"meta\"><strong>" + Fmt.esc(Store.subjectName(c.subjectId)) + "</strong><span>" + Fmt.esc(Store.userName(c.teacherId)) + " · " + Fmt.esc(c.room) + "</span></div></div>").join("") + "</div>"
          : UI.empty("calendar", "Pas de cours aujourd'hui", "Profitez-en pour avancer vos révisions.")) +
        '<a class="btn btn-outline btn-block mt-16" href="#/app/timetable">Voir l\'emploi du temps</a></section></div>' +
        '<div class="grid cols-2 mt-24"><section class="card">' + UI.cardHead("Annonces du lycée") +
        (Store.announcementsFor(user).slice(0, 3).map(announceMini).join("") || UI.empty("megaphone", "Aucune annonce")) +
        '</section><section class="card">' + UI.cardHead("Convocations") +
        (convocs.length ? convocs.map(convocationMini).join("") : UI.empty("calendarCheck", "Aucune convocation", "Vous n'avez aucune convocation en attente.")) +
        "</section></div>";
    } else if (user.role === "teacher") {
      const stats = Store.teacherStats(user);
      const todayCourses = Store.todayTimetable(user.id);
      const anns = Store.announcementsFor(user).slice(0, 3);
      const progressions = Store.teacherProgressions(user.id).slice(0, 4);
      html =
        UI.pageHead("Bonjour " + Fmt.esc(Fmt.firstName(user.name)), "Votre espace pédagogique — " + todayLabel(), 
          '<a class="btn btn-primary btn-sm" href="#/app/notes">' + Icon("edit", 16) + " Saisir des notes</a>" + actions) +
        '<div class="stat-grid">' +
        stat("Classes", stats.classes.length, Store.teacherSubject(user) ? Fmt.esc(Store.teacherSubject(user).name) : "", "users", "primary") +
        stat("Élèves suivis", stats.students.length, "Dans vos classes", "cap", "blue") +
        stat("Heures ce mois", stats.totalHours + "h", "Rémunération estimée " + Fmt.money(stats.amount), "clock", "accent") +
        stat("Avancement", Math.round(stats.progressAvg) + "%", stats.validatedProgress + "/" + stats.progressCount + " progressions validées", "chart", "green") +
        "</div>" +
        '<div class="grid cols-2-1 mt-24"><section class="card">' + UI.cardHead("Vos cours aujourd'hui", '<a class="link" href="#/app/timetable">Emploi du temps ' + Icon("arrowRight", 14) + "</a>") +
        (todayCourses.length
          ? '<div class="mini-list">' + todayCourses.map((c) => '<div class="mini-item"><span class="tag">' + c.start + " – " + c.end + '</span><div class="meta"><strong>' + Fmt.esc(Store.subjectName(c.subjectId)) + " · " + Fmt.esc(Store.className(c.classId)) + "</strong><span>" + Fmt.esc(c.room) + "</span></div></div>").join("") + "</div>"
          : UI.empty("sun", "Aucun cours aujourd'hui", "Votre journée est libre.")) +
        "</section><section class=\"card\">" + UI.cardHead("Actions rapides") +
        quickActions([
          { route: "/app/notes", icon: "edit", label: "Saisir les notes" },
          { route: "/app/hours", icon: "clock", label: "Déclarer mes heures" },
          { route: "/app/progressions", icon: "chart", label: "Mettre à jour mes progressions" },
          { route: "/app/finance", icon: "wallet", label: "Finances de mes classes" },
        ]) + "</section></div>" +
        '<div class="grid cols-2 mt-24"><section class="card">' + UI.cardHead("Finances de mes classes", '<a class="link" href="#/app/finance">Détail ' + Icon("arrowRight", 14) + "</a>") +
        (stats.classes.length ? stats.classes.slice(0, 4).map((c) => {
          const f = Store.classFinancials(c.id);
          return '<div class="subject-progress"><span class="name">' + Fmt.esc(c.name) + "</span>" + UI.progress(f.rate, f.rate >= 60 ? "green" : "accent", true) + '<span class="pct">' + Math.round(f.rate) + "%</span></div>";
        }).join("") : UI.empty("wallet", "Aucune classe")) +
        "</section><section class=\"card\">" + UI.cardHead("Progressions pédagogiques") +
        (progressions.length ? progressions.map((p) =>
          '<div class="subject-progress"><span class="name">' + Fmt.esc(p.klass ? p.klass.name : "—") + "</span>" + UI.progress(p.planned ? (p.done / p.planned) * 100 : 0, "blue", true) +
          '<span class="pct">' + Math.round(p.planned ? (p.done / p.planned) * 100 : 0) + "%</span></div>"
        ).join("") + '<a class="btn btn-outline btn-block mt-16" href="#/app/progressions">Gérer mes progressions</a>' : UI.empty("chart", "Aucune progression")) +
        "</section></div>" +
        '<div class="grid cols-2 mt-24"><section class="card">' + UI.cardHead("Annonces de la direction") +
        (anns.length ? anns.map(announceMini).join("") : UI.empty("megaphone", "Aucune annonce")) +
        "</section><section class=\"card\">" + UI.cardHead("Élèves récents dans vos classes") +
        '<div class="mini-list">' + stats.students.slice(0, 5).map((st) =>
          '<div class="mini-item"><span class="avatar avatar-sm av-' + toneForName(st.firstName + st.lastName) + '">' + Fmt.initials(st.firstName + " " + st.lastName) + '</span><div class="meta"><strong>' + Fmt.esc(Store.studentName(st)) + "</strong><span>" + Fmt.esc(Store.className(st.classId)) + "</span></div>" +
          '<a class="icon-btn" href="#/app/bulletin/' + st.id + '" title="Bulletin">' + Icon("arrowRight", 16) + "</a></div>"
        ).join("") + "</div></section></div>";
    } else if (user.role === "director") {
      const overview = Store.financeOverview();
      const classes = Store.classRanking();
      const recent = Util.sortBy(Store.payments(), "date", "desc").slice(0, 5);
      const audit = Store.audit().slice(0, 5);
      html =
        UI.pageHead("Pilotage du lycée", "Vue d'ensemble de l'établissement — " + todayLabel(),
          '<a class="btn btn-outline btn-sm" href="#/app/reports">' + Icon("chart", 16) + " Rapports</a>" +
          '<a class="btn btn-primary btn-sm" href="#/app/communication/messages">' + Icon("send", 16) + " Communiquer</a>") +
        '<div class="stat-grid">' +
        stat("Encaissé", Fmt.money(overview.paid), overview.paymentsCount + " paiements validés", "wallet", "green") +
        stat("Taux de recouvrement", Math.round(overview.rate) + "%", "Sur " + Fmt.money(overview.expected), "chart", "primary") +
        stat("Reste à recouvrer", Fmt.money(overview.balance), "Scolarité et frais annexes", "alert", "accent") +
        stat("Effectif inscrit", overview.students, overview.pendingInscriptions + " inscription(s) en attente", "cap", "blue") +
        "</div>" +
        '<div class="grid cols-2-1 mt-24"><section class="card">' + UI.cardHead("Évolution des encaissements", '<span class="tiny muted">6 derniers mois</span>') + financeChart() + "</section>" +
        '<section class="card">' + UI.cardHead("Moyens de paiement") + methodDonut() + "</section></div>" +
        '<div class="card table-card mt-24">' + UI.cardHead("Recouvrement par classe", '<a class="link" href="#/app/reports">Analyse détaillée ' + Icon("arrowRight", 14) + "</a>") +
        UI.table(["Classe", "Effectif", "Attendu", "Encaissé", "Taux", ""], classes.map((c) =>
          "<tr><td><strong>" + Fmt.esc(c.klass.name) + '</strong><div class="tiny muted">' + Store.classStudents(c.klass.id).length + " élèves</div></td>" +
          '<td class="num">' + c.students + "</td>" +
          '<td class="num">' + Fmt.money(c.expected, false) + " F</td>" +
          '<td class="num">' + Fmt.money(c.paid, false) + " F</td>" +
          '<td style="min-width:130px">' + UI.progress(c.rate, c.rate >= 60 ? "green" : c.rate >= 35 ? "accent" : "red", true) + '<div class="tiny muted">' + Math.round(c.rate) + "%</div></td>" +
          '<td class="actions"><a class="icon-btn" href="#/app/payments?class=' + c.klass.id + '" title="Paiements">' + Icon("arrowRight", 16) + "</a></td></tr>"
        )) + "</div>" +
        '<div class="grid cols-2 mt-24"><section class="card table-card">' + UI.cardHead("Derniers paiements", '<a class="link" href="#/app/payments">Tout voir ' + Icon("arrowRight", 14) + "</a>") +
        UI.table(["Élève", "Libellé", "Montant", "Mode", "Statut", ""], recent.map(paymentRow)) + "</section>" +
        '<section class="card">' + UI.cardHead("Actions de pilotage") +
        quickActions([
          { route: "/app/teachers", icon: "book", label: "Profils enseignants" },
          { route: "/app/fees", icon: "receipt", label: "Frais de scolarité" },
          { route: "/app/students", icon: "cap", label: "Inscriptions" },
          { route: "/app/communication/convocations", icon: "calendarCheck", label: "Convocations" },
        ]) +
        '<div class="form-section"><h3>Activité récente</h3><div class="mini-list">' +
        audit.map((a) =>
          '<div class="mini-item"><span class="tone-purple" style="width:30px;height:30px;border-radius:8px;display:grid;place-items:center;flex:0 0 auto">' + Icon("shield", 15) + '</span><div class="meta"><strong>' + Fmt.esc(a.details) + "</strong><span>" + Fmt.dateTime(a.at) + " · " + Fmt.esc(Store.userName(a.actorId)) + "</span></div></div>"
        ).join("") + '</div><a class="link mt-12" href="#/app/audit">Journal d\'audit ' + Icon("arrowRight", 14) + "</a></div></section></div>";
    } else if (user.role === "secretary") {
      const overview = Store.financeOverview();
      const recent = Util.sortBy(Store.payments(), "date", "desc").slice(0, 6);
      const sent = Store.sentConvocations(user).slice(0, 3);
      html =
        UI.pageHead("Espace secrétariat", "Accueil des familles, encaissements et convocations — " + todayLabel(),
          '<a class="btn btn-outline btn-sm" href="#/app/students">' + Icon("plus", 16) + " Nouvelle inscription</a>" +
          '<a class="btn btn-primary btn-sm" href="#/app/payments">' + Icon("wallet", 16) + " Enregistrer un paiement</a>") +
        '<div class="stat-grid">' +
        stat("Encaissé aujourd'hui", Fmt.money(overview.todayTotal), "Paiements validés ce jour", "wallet", "green") +
        stat("Encaissé ce mois", Fmt.money(overview.monthTotal), "Tous types de frais", "chart", "primary") +
        stat("Total encaissé", Fmt.money(overview.paid), "Année scolaire " + Store.school().year, "receipt", "blue") +
        stat("Inscriptions en attente", overview.pendingInscriptions, "Dossiers à compléter", "cap", "accent") +
        "</div>" +
        '<div class="grid cols-2-1 mt-24"><section class="card table-card">' + UI.cardHead("Derniers encaissements", '<a class="link" href="#/app/payments">Registre complet ' + Icon("arrowRight", 14) + "</a>") +
        UI.table(["Élève", "Libellé", "Montant", "Mode", "Statut", ""], recent.map(paymentRow)) + "</section>" +
        '<section class="card">' + UI.cardHead("Actions rapides") +
        quickActions([
          { route: "/app/payments", icon: "plus", label: "Encaisser un paiement" },
          { route: "/app/students", icon: "cap", label: "Inscrire un élève" },
          { route: "/app/communication/convocations", icon: "calendarCheck", label: "Envoyer une convocation" },
          { route: "/app/communication/messages", icon: "mail", label: "Écrire aux familles" },
        ]) +
        '<div class="form-section"><h3>Convocations envoyées</h3>' +
        (sent.length ? sent.map((c) => '<div class="list-line"><span class="tone-blue" style="width:32px;height:32px;border-radius:8px;display:grid;place-items:center;flex:0 0 auto">' + Icon("calendarCheck", 16) + '</span><div class="meta"><strong>' + Fmt.esc(c.motif) + "</strong><span>" + Fmt.date(c.date) + " · " + (c.ackBy || []).length + " accusé(s)</span></div></div>").join("") : '<p class="small muted">Aucune convocation envoyée.</p>') +
        "</div></section></div>" +
        '<div class="card mt-24">' + UI.cardHead("Annonces & informations") + Store.announcementsFor(user).slice(0, 4).map(announceMini).join("") + "</div>";
    } else if (user.role === "studies") {
      const teachers = Store.users().filter((u) => u.role === "teacher");
      const progs = Store.progressionsOverview();
      const avgProgress = progs.length ? progs.reduce((s, p) => s + p.pct, 0) / progs.length : 0;
      const pending = progs.filter((p) => !p.validated).slice(0, 6);
      const classes = Store.classRanking().slice(0, 4);
      html =
        UI.pageHead("Pilotage pédagogique", "Suivi des enseignants, des progressions et de la réussite des élèves — " + todayLabel(),
          '<a class="btn btn-outline btn-sm" href="#/app/progression-review">' + Icon("chart", 16) + " Contrôler les progressions</a>" +
          '<a class="btn btn-primary btn-sm" href="#/app/announcements">' + Icon("megaphone", 16) + " Publier une annonce</a>") +
        '<div class="stat-grid">' +
        stat("Enseignants", teachers.length, "En activité", "book", "primary") +
        stat("Classes", Store.classes().length, Store.students().length + " élèves", "users", "blue") +
        stat("Avancement moyen", Math.round(avgProgress) + "%", "Progressions déclarées", "chart", "green") +
        stat("À valider", progs.filter((p) => !p.validated).length, "Progressions en attente", "alert", "accent") +
        "</div>" +
        '<div class="grid cols-2-1 mt-24"><section class="card table-card">' + UI.cardHead("Progressions à contrôler", '<a class="link" href="#/app/progression-review">Tout voir ' + Icon("arrowRight", 14) + "</a>") +
        UI.table(["Enseignant", "Classe", "Avancement", "Statut", ""], pending.map((p) =>
          '<tr><td><div class="cell-main"><span class="avatar avatar-sm av-' + toneForName(p.teacher ? p.teacher.name : "?") + '">' + Fmt.initials(p.teacher ? p.teacher.name : "?") + '</span><div class="meta"><strong>' + Fmt.esc(p.teacher ? p.teacher.name : "—") + "</strong><span>" + Fmt.esc(p.subject ? p.subject.name : "") + "</span></div></div></td>" +
          "<td>" + Fmt.esc(p.klass ? p.klass.name : "—") + "</td>" +
          '<td style="min-width:120px">' + UI.progress(p.pct, "accent", true) + '<div class="tiny muted">' + Math.round(p.pct) + "% · " + p.done + "h/" + p.planned + "h</div></td>" +
          "<td>" + UI.badge("En attente", "accent") + "</td>" +
          '<td class="actions"><a class="icon-btn" href="#/app/progression-review" title="Examiner">' + Icon("eye", 16) + "</a></td></tr>"
        )) + "</section>" +
        '<section class="card">' + UI.cardHead("Actions rapides") +
        quickActions([
          { route: "/app/students", icon: "cap", label: "Profils élèves" },
          { route: "/app/teachers", icon: "book", label: "Profils enseignants" },
          { route: "/app/notes", icon: "award", label: "Résultats & bulletins" },
          { route: "/app/timetable", icon: "calendar", label: "Emplois du temps" },
        ]) +
        '<div class="form-section"><h3>Moyennes par classe</h3>' + classes.map((c) => {
          const avg = Store.classAverage(c.klass.id, Store.school().term);
          return '<div class="subject-progress"><span class="name">' + Fmt.esc(c.klass.name) + "</span>" + UI.progress(avg ? avg * 5 : 0, "purple", true) + '<span class="pct">' + (avg !== null ? Fmt.eight(avg) : "—") + "</span></div>";
        }).join("") + "</div></section></div>" +
        '<div class="card mt-24">' + UI.cardHead("Annonces récentes") + Store.announcementsFor(user).slice(0, 4).map(announceMini).join("") + "</div>";
    } else if (user.role === "admin") {
      const users = Store.users();
      const active = users.filter((u) => u.active !== false);
      const byRole = Object.keys(Store.ROLES).map((r) => ({ role: r, label: Store.ROLES[r], count: users.filter((u) => u.role === r).length })).filter((r) => r.count);
      html =
        UI.pageHead("Administration du système", "Comptes, droits et paramètres de la plateforme — " + todayLabel(),
          '<a class="btn btn-outline btn-sm" href="#/app/settings">' + Icon("settings", 16) + " Paramètres</a>" +
          '<a class="btn btn-primary btn-sm" href="#/app/users">' + Icon("plus", 16) + " Ajouter un utilisateur</a>") +
        '<div class="stat-grid">' +
        stat("Utilisateurs", users.length, byRole.length + " profils différents", "users", "primary") +
        stat("Comptes actifs", active.length, (users.length - active.length) + " compte(s) désactivé(s)", "checkCircle", "green") +
        stat("Élèves", Store.students().length, Store.classes().length + " classes", "cap", "blue") +
        stat("Événements journalisés", Store.audit().length, "Journal d'audit", "shield", "purple") +
        "</div>" +
        '<div class="grid cols-2-1 mt-24"><section class="card">' + UI.cardHead("Répartition des comptes") +
        '<div class="mini-list">' + byRole.map((r) =>
          '<div class="subject-progress"><span class="name">' + r.label + "</span>" + UI.progress((r.count / users.length) * 100, "primary", true) + '<span class="pct">' + r.count + "</span></div>"
        ).join("") + "</div></section>" +
        '<section class="card">' + UI.cardHead("Sécurité & gouvernance") +
        '<div class="lock-note">' + Icon("lock", 20) + "<div><h3>Compte du Directeur protégé</h3><p>Seul le Directeur peut modifier son propre compte. Aucun autre administrateur ne peut y accéder.</p></div></div>" +
        '<div class="alert alert-warn mt-16">' + Icon("alert", 18) + "<div>L'administrateur ne peut pas modifier les paiements ni les frais de scolarité. Ces opérations relèvent du secrétariat et de la direction.</div></div>" +
        '<a class="btn btn-outline btn-block mt-8" href="#/app/users">Gérer les utilisateurs</a></section></div>' +
        '<div class="grid cols-2 mt-24"><section class="card">' + UI.cardHead("Journal d'audit récent", '<a class="link" href="#/app/audit">Tout voir ' + Icon("arrowRight", 14) + "</a>") +
        '<div class="mini-list">' + Store.audit().slice(0, 6).map((a) =>
          '<div class="mini-item"><span class="tone-purple" style="width:30px;height:30px;border-radius:8px;display:grid;place-items:center;flex:0 0 auto">' + Icon("shield", 15) + '</span><div class="meta"><strong>' + Fmt.esc(a.details) + "</strong><span>" + Fmt.dateTime(a.at) + " · " + Fmt.esc(Store.userName(a.actorId)) + "</span></div></div>"
        ).join("") + "</div></section>" +
        '<section class="card">' + UI.cardHead("Configuration rapide") +
        quickActions([
          { route: "/app/users", icon: "users", label: "Utilisateurs & droits" },
          { route: "/app/settings", icon: "settings", label: "Établissement & classes" },
          { route: "/app/audit", icon: "shield", label: "Journal d'audit" },
          { route: "/app/payments", icon: "eye", label: "Consulter les paiements" },
        ]) + '<div class="hint mt-16">Les droits de chaque compte peuvent être ajustés individuellement depuis la fiche utilisateur.</div></section></div>';
    } else if (user.role === "staff") {
      const anns = Store.announcementsFor(user);
      html =
        UI.pageHead("Bonjour " + Fmt.esc(Fmt.firstName(user.name)), "Espace vie scolaire — " + todayLabel(),
          '<a class="btn btn-primary btn-sm" href="#/app/students">' + Icon("users", 16) + " Consulter les élèves</a>") +
        '<div class="stat-grid">' +
        stat("Élèves", Store.students().length, Store.classes().length + " classes", "cap", "primary") +
        stat("Annonces", anns.length, "Communications reçues", "megaphone", "accent") +
        stat("Messages", Store.notifications(user).messages, "Non lus", "mail", "blue") +
        stat("Classes", Store.classes().length, "Année " + Store.school().year, "grid", "green") +
        "</div>" +
        '<div class="grid cols-2 mt-24"><section class="card">' + UI.cardHead("Annonces & communiqués", '<a class="link" href="#/app/announcements">Tout voir ' + Icon("arrowRight", 14) + "</a>") +
        (anns.length ? anns.slice(0, 5).map(announceMini).join("") : UI.empty("megaphone", "Aucune annonce")) +
        '</section><section class="card">' + UI.cardHead("Accès rapides") +
        quickActions([
          { route: "/app/students", icon: "cap", label: "Répertoire des élèves" },
          { route: "/app/timetable", icon: "calendar", label: "Emplois du temps" },
          { route: "/app/communication/messages", icon: "mail", label: "Messagerie" },
          { route: "/app/profile", icon: "user", label: "Mon profil" },
        ]) + "</section></div>";
    } else {
      html = UI.pageHead("Mon espace", todayLabel()) + UI.empty("home", "Bienvenue", "Votre espace personnel est prêt.");
    }
    return html;
  };

  /* ------------------------------ Bulletin -------------------------------- */
  function canAccessStudent(user, st) {
    if (!st) return false;
    if (["director", "studies", "admin", "secretary", "staff"].includes(user.role)) return true;
    if (user.role === "parent") return (st.parentIds || []).includes(user.id);
    if (user.role === "student") return user.studentId === st.id;
    if (user.role === "teacher") return (user.classes || []).includes(st.classId);
    return false;
  }
  Widgets.canAccessStudent = canAccessStudent;

  Views.bulletin = function (user, param) {
    const st = Store.student(param);
    if (!st || !canAccessStudent(user, st) || !Store.can(user, "notes.view")) {
      return UI.pageHead("Bulletin scolaire", "Accès au bulletin") +
        UI.empty("lock", "Bulletin non accessible", "Vous n'êtes pas autorisé à consulter ce bulletin.", '<a class="btn btn-outline" href="#/app">Retour au tableau de bord</a>');
    }
    const term = App.state.bulletinTerm || Store.school().term;
    const b = Store.bulletin(st.id, term);
    const teacher = (id) => Store.user(id);
    const rows = b.rows.map((r) =>
      "<tr><td><strong>" + Fmt.esc(r.subject.name) + "</strong></td>" +
      '<td class="num">' + (r.devoir !== null ? Fmt.eight(r.devoir) : "—") + "</td>" +
      '<td class="num">' + (r.composition !== null ? Fmt.eight(r.composition) : "—") + "</td>" +
      '<td class="num">' + Fmt.eight(r.average) + "</td>" +
      '<td class="num">' + r.coef + "</td>" +
      '<td class="num">' + Fmt.eight(r.average * r.coef) + "</td>" +
      "<td>" + Fmt.esc(teacher(r.teacherId) ? teacher(r.teacherId).name : "—") + "</td></tr>"
    );
    return (
      UI.pageHead("Bulletin scolaire", Fmt.esc(Store.studentName(st)) + " · " + Fmt.esc(Store.className(st.classId)) + " · " + Fmt.esc(term),
        '<div class="flex gap-8">' + Store.school().terms.map((t) => '<button class="btn btn-sm ' + (t === term ? "btn-primary" : "btn-outline") + '" type="button" data-act="setBulletinTerm" data-term="' + Fmt.esc(t) + '">' + Fmt.esc(t) + "</button>").join("") + "</div>" +
        '<button class="btn btn-outline btn-sm" type="button" data-act="printPage">' + Icon("print", 16) + " Imprimer</button>") +
      '<div class="bulletin-page"><div class="bulletin-toolbar"><a class="btn btn-ghost btn-sm" href="#/app/child/' + st.id + '">' + Icon("arrowLeft", 15) + " Retour au dossier</a>" +
      '<span class="tiny muted">Document généré le ' + Fmt.date(new Date().toISOString()) + "</span></div>" +
      '<div class="sheet" id="print-sheet">' +
      '<div class="sheet-head"><div class="sheet-school"><span class="brand-mark logo-img"><img src="assets/img/logo.png" alt="Logo Lycée Les Palmiers"></span><div><h2>' + Fmt.esc(Store.school().name) + "</h2><p>" + Fmt.esc(Store.school().address) + " · " + Fmt.esc(Store.school().phone) + "</p></div></div>" +
      '<div class="sheet-title"><h1>Bulletin scolaire</h1><p>' + Fmt.esc(term) + " · Année " + Fmt.esc(Store.school().year) + "</p></div></div>" +
      '<div class="sheet-student"><div><div class="lbl">Élève</div><div class="val">' + Fmt.esc(Store.studentName(st)) + '</div><div class="tiny muted">' + Fmt.esc(st.matricule) + " · " + Fmt.esc(Store.className(st.classId)) + "</div></div>" +
      '<div><div class="lbl">Né(e) le</div><div class="val">' + Fmt.date(st.birth) + '</div><div class="tiny muted">' + Fmt.esc(st.gender === "F" ? "Féminin" : "Masculin") + "</div></div>" +
      '<div><div class="lbl">Professeur principal</div><div class="val">' + Fmt.esc(Store.userName((Store.klass(st.classId) || {}).titulaireId)) + '</div><div class="tiny muted">' + Store.classStudents(st.classId).length + " élèves</div></div></div>" +
      (rows.length
        ? '<table class="sheet-table"><thead><tr><th>Matière</th><th class="num">Devoir</th><th class="num">Composition</th><th class="num">Moyenne</th><th class="num">Coef.</th><th class="num">Total</th><th>Enseignant</th></tr></thead><tbody>' + rows.join("") + "</tbody></table>"
        : UI.empty("award", "Aucune note pour ce trimestre", "Les notes apparaîtront dès leur saisie par les enseignants.")) +
      '<div class="sheet-summary"><div class="sheet-average">' + (b.average !== null ? Fmt.eight(b.average) : "—") + " / 20<small>Moyenne générale</small></div>" +
      "<div>" + '<div class="lbl tiny muted" style="text-transform:uppercase;letter-spacing:.1em;font-weight:700">Rang</div>' +
      '<div class="strong" style="font-size:18px">' + (b.rank ? b.rank + "e sur " + b.ranked : "—") + "</div></div>" +
      "<div>" + '<div class="lbl tiny muted" style="text-transform:uppercase;letter-spacing:.1em;font-weight:700">Moyenne de classe</div>' +
      '<div class="strong" style="font-size:18px">' + (b.classAverage !== null ? Fmt.eight(b.classAverage) + " / 20" : "—") + "</div></div>" +
      "<div>" + '<div class="lbl tiny muted" style="text-transform:uppercase;letter-spacing:.1em;font-weight:700">Assiduité</div>' +
      '<div class="strong" style="font-size:18px">' + (st.status === "En attente" ? "Dossier à compléter" : "Régulière") + "</div></div></div>" +
      '<div class="mt-16"><div class="lbl tiny muted" style="text-transform:uppercase;letter-spacing:.1em;font-weight:700;margin-bottom:4px">Appréciation du conseil de classe</div>' +
      '<p style="font-size:12px;color:var(--ink-2);margin-top:4px">' + Fmt.esc(b.appreciation) + "</p></div>" +
      '<div class="sheet-sign"><div class="sign-line">Le Professeur principal</div><div class="sign-line">Le Directeur des études</div><div class="sign-line">Le Directeur</div></div>' +
      '<div class="sheet-note">' + Fmt.esc(Store.school().name) + " — " + Fmt.esc(Store.school().motto) + " · Document officiel généré par la plateforme scolaire.</div>" +
      "</div></div>"
    );
  };

  App.act("setBulletinTerm", function (el) {
    App.state.bulletinTerm = el.dataset.term;
    App.refresh();
  });

  App.act("printPage", function () { window.print(); });

  /* ------------------------------ Profil ---------------------------------- */
  Views.profile = function (user) {
    const kids = user.role === "parent" ? Store.childrenOf(user.id) : [];
    const st = user.role === "student" ? Store.student(user.studentId) : null;
    const teacher = user.role === "teacher" ? user : null;
    const facts = [];
    if (teacher) {
      facts.push(["Matière", Store.subjectName(teacher.subjectId)]);
      facts.push(["Classes", (teacher.classes || []).length]);
      facts.push(["Taux horaire", Fmt.money(teacher.rate)]);
      facts.push(["Bureau", teacher.office || "—"]);
    }
    if (st) {
      facts.push(["Classe", Store.className(st.classId)]);
      facts.push(["Matricule", st.matricule]);
      facts.push(["Statut", st.status]);
    }
    if (kids.length) {
      facts.push(["Enfants associés", kids.map((k) => Fmt.firstName(k.firstName)).join(", ")]);
    }
    return (
      UI.pageHead("Mon profil", "Vos informations personnelles et paramètres de connexion.") +
      '<div class="grid cols-2-1">' +
      '<section class="card">' + UI.cardHead("Informations personnelles") +
      '<form data-form="saveProfile">' +
      '<div class="form-section" style="border-top:0;padding-top:0;margin-top:0"><h3>Photo de profil</h3>' +
      '<div class="photo-field"><div id="profile-photo-preview">' + UI.userAvatar(user, { size: "xl" }) + '</div>' +
      '<div><div class="photo-actions"><label class="btn btn-outline btn-sm" style="cursor:pointer">' + Icon("edit", 15) + ' Changer la photo<input type="file" accept="image/*" data-photo-input="profilePhoto" style="display:none"></label>' +
      (user.photo ? '<button type="button" class="btn btn-ghost btn-sm" data-act="removeProfilePhoto">Retirer</button>' : '') + '</div>' +
      '<div class="hint mt-8">Photo JPG/PNG recommandée. Elle sera affichée sur votre profil.</div>' +
      '<input type="hidden" name="photo" id="profilePhoto" value="' + Fmt.esc(user.photo || "") + '"></div></div></div>' +
      '<div class="form-section"><h3>Identité</h3><div class="form-grid">' +
      UI.field({ label: "Nom complet", name: "name", value: user.name, required: true }) +
      UI.field({ label: "Adresse e-mail", name: "email", type: "email", value: user.email, required: true }) +
      UI.field({ label: "Téléphone", name: "phone", type: "tel", value: user.phone || "" }) +
      UI.field({ label: "Fonction", name: "title", value: user.title || Store.roleLabel(user.role), attrs: "disabled" }) +
      "</div></div>" +
      '<div class="form-actions"><a class="btn btn-ghost" href="#/app">Annuler</a><button class="btn btn-primary" type="submit">' + Icon("check", 16) + " Enregistrer</button></div></form>" +
      '<div class="form-section"><h3>Sécurité</h3><form data-form="changePassword"><div class="form-grid">' +
      UI.field({ label: "Mot de passe actuel", name: "oldPassword", type: "password", required: true, attrs: 'autocomplete="current-password"' }) +
      UI.field({ label: "Nouveau mot de passe", name: "newPassword", type: "password", required: true, hint: "6 caractères minimum", attrs: 'autocomplete="new-password"' }) +
      UI.field({ label: "Confirmer", name: "confirm", type: "password", required: true, cls: "full", attrs: 'autocomplete="new-password"' }) +
      "</div>" +
      '<div class="form-actions"><button class="btn btn-dark" type="submit">' + Icon("key", 16) + " Modifier le mot de passe</button></div></form></div>" +
      "</section>" +
      '<div><section class="card"><div class="profile-strip">' + UI.userAvatar(user, { size: "xl" }) +
      '<div class="meta"><h2>' + Fmt.esc(user.name) + "</h2><div class=\"sub\">" + Fmt.esc(user.title || Store.roleLabel(user.role)) + "</div>" +
      '<div class="flex gap-8 mt-8">' + UI.roleBadge(user.role) + (user.active !== false ? UI.badge("Compte actif", "green") : UI.badge("Désactivé", "red")) + "</div></div></div>" +
      '<dl class="kv-list mt-16">' +
      '<div class="kv"><dt>E-mail</dt><dd>' + Fmt.esc(user.email) + "</dd></div>" +
      '<div class="kv"><dt>Téléphone</dt><dd>' + Fmt.esc(user.phone || "—") + "</dd></div>" +
      facts.map((f) => '<div class="kv"><dt>' + f[0] + "</dt><dd>" + Fmt.esc(f[1]) + "</dd></div>").join("") +
      '<div class="kv"><dt>Compte créé le</dt><dd>' + Fmt.date(user.createdAt) + "</dd></div>" +
      "</dl>" +
      (user.role === "director" ? '<div class="lock-note mt-16">' + Icon("shield", 18) + "<div><h3>Compte protégé</h3><p>Votre compte est le seul à pouvoir modifier ses propres informations. L'administrateur n'y a pas accès.</p></div></div>" : "") +
      (kids.length ? '<div class="form-section"><h3>Mes enfants</h3>' + kids.map((k) => '<div class="list-line"><span class="avatar avatar-sm av-' + toneForName(k.firstName + k.lastName) + '">' + Fmt.initials(k.firstName + " " + k.lastName) + '</span><div class="meta"><strong>' + Fmt.esc(Store.studentName(k)) + "</strong><span>" + Fmt.esc(Store.className(k.classId)) + " · " + Fmt.esc(k.matricule) + '</span></div><a class="icon-btn" href="#/app/child/' + k.id + '">' + Icon("arrowRight", 16) + "</a></div>").join("") + "</div>" : "") +
      "</section></div></div>"
    );
  };

  App.form("saveProfile", function (data) {
    const user = Store.currentUser();
    if (!data.name || data.name.trim().length < 3) return UI.toast("Le nom doit contenir au moins 3 caractères.", "error");
    const patch = { name: data.name.trim(), email: data.email, phone: data.phone };
    if (typeof data.photo === "string") patch.photo = data.photo;
    const res = Store.updateUser(user.id, patch, user.id);
    if (!res.ok) return UI.toast(res.error, "error");
    UI.toast("Profil mis à jour.");
    App.refresh();
  });

  App.act("removeProfilePhoto", function () {
    const user = Store.currentUser();
    Store.updateUser(user.id, { photo: "" }, user.id);
    UI.toast("Photo retirée.");
    App.refresh();
  });

  document.addEventListener("change", function (e) {
    const input = e.target.closest("[data-photo-input]");
    if (!input) return;
    const file = input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return UI.toast("Veuillez choisir une image.", "error");
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        const max = 320;
        let w = img.width, h = img.height;
        if (w > h && w > max) { h = Math.round(h * max / w); w = max; }
        else if (h > max) { w = Math.round(w * max / h); h = max; }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        const hidden = document.getElementById(input.dataset.photoInput);
        if (hidden) hidden.value = dataUrl;
        const preview = document.getElementById("profile-photo-preview");
        if (preview) preview.innerHTML = '<span class="avatar avatar-xl has-photo"><img src="' + dataUrl + '" alt="Photo de profil"></span>';
        UI.toast("Photo prête. Cliquez sur Enregistrer pour confirmer.", "info");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

  App.form("changePassword", function (data) {
    const user = Store.currentUser();
    if (!data.oldPassword || !data.newPassword) return UI.toast("Renseignez les deux mots de passe.", "error");
    if (data.newPassword !== data.confirm) return UI.toast("La confirmation ne correspond pas.", "error");
    const res = Store.changePassword(user.id, data.oldPassword, data.newPassword, user.id);
    if (!res.ok) return UI.toast(res.error, "error");
    UI.toast("Mot de passe modifié avec succès.");
    App.refresh();
  });

  /* ------------------------------ Actions coquille ------------------------- */
  App.act("toggleSidebar", function () {
    const app = document.getElementById("app");
    if (app) app.classList.toggle("nav-open");
  });
  App.act("closeSidebar", function () {
    const app = document.getElementById("app");
    if (app) app.classList.remove("nav-open");
  });
  App.act("logout", function () {
    Store.logout();
    UI.closeModal();
    UI.toast("Vous êtes déconnecté.", "info");
    location.hash = "#/";
  });

  Views.notfound = function () {
    return UI.pageHead("Page introuvable", "Cette section n'existe pas ou n'est plus disponible.") +
      UI.empty("alert", "Rien à afficher ici", "Vérifiez le lien ou revenez à votre tableau de bord.", '<a class="btn btn-primary" href="#/app">Mon tableau de bord</a>');
  };

  window.Dashboard = { stat, toneForName, shortMoney, todayLabel, quickActions, financeChart, methodDonut };
})();
