/* Vues parent / élève : enfants, dossier élève, enseignants, finances, annonces. */
(function () {
  "use strict";

  const V = window.Views;
  const W = window.Widgets;
  const tone = W.toneForName;

  function guard(user, perm) {
    if (perm && !Store.can(user, perm)) {
      return UI.empty("lock", "Accès non autorisé", "Votre profil ne dispose pas de cette fonctionnalité.", '<a class="btn btn-outline" href="#/app">Retour au tableau de bord</a>');
    }
    return null;
  }

  function childStats(st) {
    const b = Store.bulletin(st.id, Store.school().term);
    const fin = Store.studentFinancials(st);
    return { b, fin };
  }

  V.children = function (user) {
    const g = guard(user, "notes.view"); if (g) return UI.pageHead("Mes enfants") + g;
    const kids = user.role === "parent" ? Store.childrenOf(user.id) : user.role === "student" ? [Store.student(user.studentId)].filter(Boolean) : [];
    return (
      UI.pageHead("Mes enfants", "Suivez la scolarité, les résultats et la situation de chaque enfant.",
        '<a class="btn btn-outline btn-sm" href="#/app/communication/messages">' + Icon("mail", 16) + " Contacter l'administration</a>") +
      (kids.length
        ? '<div class="child-grid">' + kids.map((st) => {
            const { b, fin } = childStats(st);
            const teachers = Store.teachersOfClass(st.classId).slice(0, 4);
            return '<article class="child-card">' +
              '<div class="child-top">' + UI.studentAvatar(st,{size:'lg'}) +
              '<div class="meta"><h3>' + Fmt.esc(Store.studentName(st)) + "</h3><span>" + Fmt.esc(Store.className(st.classId)) + " · " + Fmt.esc(st.matricule) + "</span></div>" +
              UI.statusBadge(st.status) + "</div>" +
              '<div class="child-chips"><span class="chip">' + Icon("award", 14) + " Moyenne " + (b.average !== null ? Fmt.eight(b.average) + "/20" : "—") + "</span>" +
              (b.rank ? '<span class="chip">' + Icon("chart", 14) + " " + b.rank + "e / " + b.ranked + "</span>" : "") +
              '<span class="chip">' + Icon("wallet", 14) + " Solde " + Fmt.money(fin.balance, false) + " F</span></div>" +
              '<div class="mini-list">' + teachers.map((t) => '<div class="mini-item"><span class="avatar avatar-sm av-' + tone(t.name) + '">' + Fmt.initials(t.name) + '</span><div class="meta"><strong>' + Fmt.esc(t.name) + "</strong><span>" + Fmt.esc(Store.subjectName(t.subjectId)) + "</span></div></div>").join("") + "</div>" +
              '<div class="child-actions"><a class="btn btn-sm btn-primary" href="#/app/bulletin/' + st.id + '">' + Icon("award", 15) + " Voir le bulletin</a>" +
              '<a class="btn btn-sm btn-outline" href="#/app/child/' + st.id + '">' + Icon("user", 15) + " Dossier complet</a>" +
              '<a class="btn btn-sm btn-ghost" href="#/app/teachers">' + Icon("book", 15) + " Enseignants</a></div></article>";
          }).join("") + "</div>"
        : UI.empty("users", "Aucun enfant associé", "Demandez au secrétariat d'associer le matricule de votre enfant à votre compte.", '<a class="btn btn-primary btn-sm" href="#/app/profile">Voir mon profil</a>'))
    );
  };

  V.child = function (user, id) {
    const st = Store.student(id);
    if (!st || !W.canAccessStudent(user, st)) {
      return UI.pageHead("Dossier élève") + UI.empty("lock", "Dossier inaccessible", "Ce dossier n'existe pas ou vous n'y avez pas accès.", '<a class="btn btn-outline" href="#/app">Retour</a>');
    }
    const b = Store.bulletin(st.id, Store.school().term);
    const fin = Store.studentFinancials(st);
    const pays = Store.studentPayments(st.id);
    const teachers = Store.teachersOfClass(st.classId);
    const convos = Store.convocationsFor(user).filter((c) => c.studentId === st.id);
    return (
      UI.pageHead(Fmt.esc(Store.studentName(st)), Fmt.esc(Store.className(st.classId)) + " · Matricule " + Fmt.esc(st.matricule),
        '<a class="btn btn-outline btn-sm" href="#/app/bulletin/' + st.id + '">' + Icon("award", 16) + " Bulletin</a>" +
        (Store.can(user, "payments.record") ? '<button class="btn btn-primary btn-sm" type="button" data-act="openPayment" data-student="' + st.id + '">' + Icon("plus", 16) + " Enregistrer un paiement</button>" : "")) +
      '<div class="card mb-16"><div class="profile-strip"><span class="avatar avatar-xl av-' + tone(st.firstName + st.lastName) + '">' + Fmt.initials(st.firstName + " " + st.lastName) + "</span>" +
      '<div class="meta"><h2>' + Fmt.esc(Store.studentName(st)) + "</h2>" +
      '<div class="sub">' + Fmt.esc(Store.className(st.classId)) + " · " + Fmt.esc((Store.klass(st.classId) || {}).room || "") + " · Né(e) le " + Fmt.date(st.birth) + "</div>" +
      '<div class="flex gap-8 mt-8">' + UI.statusBadge(st.status) + W.classChip(st) + "</div></div>" +
      '<div class="profile-facts">' +
      [['Moyenne', b.average !== null ? Fmt.eight(b.average) + " / 20" : "—"], ['Rang', b.rank ? b.rank + "e / " + b.ranked : "—"], ['Solde', Fmt.money(fin.balance)], ['Parent / tuteur', Store.parentName(st)]].map((f) =>
        '<div class="profile-fact"><div class="lbl">' + f[0] + '</div><div class="val">' + Fmt.esc(String(f[1])) + "</div></div>"
      ).join("") +
      "</div></div></div>" +

      '<div class="grid cols-2-1">' +
      '<div><section class="card table-card">' + UI.cardHead("Résultats — " + Store.school().term, '<a class="link" href="#/app/bulletin/' + st.id + '">Bulletin complet ' + Icon("arrowRight", 14) + "</a>") +
      UI.table(["Matière", "Devoir", "Composition", "Moyenne", "Appréciation"], b.rows.map((r) =>
        "<tr><td><strong>" + Fmt.esc(r.subject.name) + "</strong></td>" +
        '<td class="num">' + (r.devoir !== null ? Fmt.eight(r.devoir) : "—") + "</td>" +
        '<td class="num">' + (r.composition !== null ? Fmt.eight(r.composition) : "—") + "</td>" +
        '<td class="num"><span class="avg-badge ' + W.avgClass(r.average) + '">' + Fmt.eight(r.average) + "</span></td>" +
        '<td class="small muted">' + (r.average >= 14 ? "Très bien" : r.average >= 12 ? "Bien" : r.average >= 10 ? "Passable" : "À renforcer") + "</td></tr>"
      ), { empty: "Aucune note saisie pour ce trimestre." }) + "</section>" +

      '<section class="card table-card mt-24">' + UI.cardHead("Situation financière", '<span class="small muted">Attendu : ' + Fmt.money(fin.expected) + "</span>") +
      UI.table(["Date", "Libellé", "Montant", "Mode", "Statut"], pays.map((p) =>
        "<tr><td>" + Fmt.date(p.date) + "</td><td>" + Fmt.esc(p.label) + '<div class="tiny muted">' + Fmt.esc(p.reference) + "</div></td>" +
        '<td class="num">' + Fmt.money(p.amount) + "</td><td>" + Fmt.esc(p.method) + "</td><td>" + (p.status === "cancelled" ? UI.badge("Annulé", "red") : UI.badge("Validé", "green")) + "</td></tr>"
      ), { empty: "Aucun paiement enregistré pour cet élève." }) +
      '<div style="padding:14px 20px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12.5px">' +
      "<span>Total payé : <strong>" + Fmt.money(fin.paid) + "</strong></span><span>Solde : <strong style=\"color:" + (fin.balance > 0 ? "var(--red)" : "var(--green)") + "\">" + Fmt.money(fin.balance) + "</strong></span></div></section></div>" +

      '<div><section class="card">' + UI.cardHead("Enseignants de la classe") +
      '<div class="mini-list">' + teachers.map((t) => {
        const sub = Store.subjectName(t.subjectId);
        return '<div class="mini-item" style="align-items:flex-start">' + UI.userAvatar(t, {size:'md'}) +
          '<div class="meta"><strong>' + Fmt.esc(t.name) + "</strong><span>" + Fmt.esc(sub) + "</span><span>" + Fmt.esc(t.email) + "</span></div></div>";
      }).join("") + "</div>" +
      '<a class="btn btn-outline btn-block mt-16" href="#/app/teachers">Voir tous les profils</a></section>' +

      '<section class="card mt-24">' + UI.cardHead("Informations") +
      '<dl class="kv-list">' +
      [['Classe', Store.className(st.classId)], ['Matricule', st.matricule], ['Date de naissance', Fmt.date(st.birth)], ['Sexe', st.gender === "F" ? "Féminin" : "Masculin"],
       ['Parent / tuteur', Store.parentName(st)], ['Téléphone', st.guardianPhone || "—"], ['Adresse', st.address || "—"]].map((f) =>
        '<div class="kv"><dt>' + f[0] + "</dt><dd>" + Fmt.esc(String(f[1])) + "</dd></div>"
      ).join("") + "</dl></section>" +

      (convos.length ? '<section class="card mt-24">' + UI.cardHead("Convocations") + convos.slice(0, 4).map((c) =>
        '<div class="list-line"><div class="meta"><strong>' + Fmt.esc(c.motif) + "</strong><span>" + Fmt.date(c.date) + " · " + Fmt.esc(c.time) + " · " + Fmt.esc(c.place) + "</span></div>" +
        '<button class="btn btn-sm btn-soft" type="button" data-act="readConvocation" data-id="' + c.id + '">Lire</button></div>'
      ).join("") + "</section>" : "") +
      "</div></div>"
    );
  };

  V.teachers = function (user) {
    const g = guard(user, "teachers.view");
    // Parents may have teachers.view; director/studies/admin too.
    // If not permitted (teacher/student), show a friendly message.
    if (g) return UI.pageHead("Corps enseignant") + g;

    const teachers = Store.users().filter((u) => u.role === "teacher");
    const q = (App.state.teacherQuery || "").toLowerCase();
    const filtered = teachers.filter((t) => !q || (t.name + " " + Store.subjectName(t.subjectId) + " " + (t.classes || []).map((c) => Store.className(c)).join(" ")).toLowerCase().includes(q));
    return (
      UI.pageHead("Corps enseignant", teachers.length + " enseignants au service de la réussite de vos enfants.",
        (Store.can(user, "users.manage") ? '<a class="btn btn-primary btn-sm" href="#/app/users">' + Icon("plus", 16) + " Ajouter un enseignant</a>" : "")) +
      '<div class="filter-row"><div class="search-box">' + Icon("search", 17) + '<input class="input" type="search" placeholder="Rechercher un enseignant, une matière..." value="' + Fmt.esc(App.state.teacherQuery || "") + '" data-live-filter="teacherQuery"></div>' +
      '<span class="result-count">' + filtered.length + " enseignant(s)</span></div>" +
      '<div class="teacher-grid">' + filtered.map((t) => {
        const sub = Store.subject(t.subjectId);
        const classes = (t.classes || []).map((id) => Store.klass(id)).filter(Boolean);
        return '<article class="teacher-card"><div class="teacher-top">' + UI.userAvatar(t, {size:'lg'}) +
          '<div class="meta"><h3>' + Fmt.esc(t.name) + "</h3><span>" + Fmt.esc(sub ? sub.name : t.title) + "</span></div></div>" +
          '<p class="bio">' + Fmt.esc(t.bio || "Enseignant au Lycée Les Palmiers.") + "</p>" +
          '<div class="teacher-classes">' + classes.map((c) => '<span class="tag">' + Fmt.esc(c.name) + "</span>").join("") + "</div>" +
          '<div class="info-row">' + Icon("mail", 15) + "<span>" + Fmt.esc(t.email) + "</span></div>" +
          '<div class="info-row">' + Icon("phone", 15) + "<span>" + Fmt.esc(t.phone || "—") + "</span></div>" +
          '<div class="teacher-foot"><span class="tiny muted">' + Fmt.esc(t.office || "") + "</span>" +
          ((user.role === "director" || user.role === "studies" || user.role === "admin")
            ? '<button class="btn btn-sm btn-soft" type="button" data-act="openTeacherProfile" data-id="' + t.id + '">Voir le profil</button>'
            : '<span class="badge badge-green">Disponible</span>') + "</div></article>";
      }).join("") + "</div>"
    );
  };

  V.finance = function (user) {
    if (user.role === "parent") return parentFinance(user);
    if (user.role === "teacher") return teacherFinance(user);
    if (["director", "secretary", "admin", "studies"].includes(user.role)) return adminFinance(user);
    return UI.pageHead("Situation financière") + UI.empty("lock", "Accès non disponible", "Cette section ne s'applique pas à votre profil.");
  };

  function parentFinance(user) {
    const kids = Store.childrenOf(user.id);
    if (!kids.length) return UI.pageHead("Situation financière", "Suivi des paiements de scolarité.") + UI.empty("wallet", "Aucun enfant associé", "Le secrétariat peut associer votre compte au dossier de votre enfant.");
    const selectedId = App.state.financeChild || kids[0].id;
    const st = Store.student(selectedId) || kids[0];
    const fin = Store.studentFinancials(st);
    const pays = Store.studentPayments(st.id);
    const applicable = Store.applicableFees(st.classId);
    return (
      UI.pageHead("Situation financière", "Suivi transparent des frais et paiements de " + (kids.length > 1 ? "vos enfants" : "votre enfant") + ".") +
      (kids.length > 1 ? '<div class="tabs mb-16" data-tabs="financeChild">' + kids.map((k) => '<button type="button" class="tab' + (k.id === st.id ? " active" : "") + '" data-tab="' + k.id + '" data-act="pickFinanceChild" data-id="' + k.id + '">' + Fmt.esc(k.firstName) + "</button>").join("") + "</div>" : "") +
      '<div class="stat-grid">' +
      UI.stat({ label: "Frais obligatoires", value: Fmt.money(fin.expected), sub: Store.className(st.classId), icon: "receipt", tone: "primary" }) +
      UI.stat({ label: "Total payé", value: Fmt.money(fin.paid), sub: pays.filter((p) => p.status !== "cancelled").length + " paiement(s) validé(s)", icon: "checkCircle", tone: "green" }) +
      UI.stat({ label: "Solde restant", value: Fmt.money(fin.balance), sub: fin.balance > 0 ? "À régulariser" : "Aucun solde dû", icon: "wallet", tone: fin.balance > 0 ? "accent" : "green" }) +
      UI.stat({ label: "Taux de règlement", value: Math.round(fin.rate) + "%", sub: "Frais obligatoires", icon: "chart", tone: "blue" }) +
      "</div>" +
      '<div class="grid cols-2-1 mt-24"><section class="card table-card">' + UI.cardHead("Historique des paiements", '<span class="small muted">' + Fmt.esc(Store.studentName(st)) + "</span>") +
      UI.table(["Date", "Libellé", "Montant", "Mode", "Référence", "Statut"], pays.map((p) =>
        "<tr><td>" + Fmt.date(p.date) + "</td><td>" + Fmt.esc(p.label) + "</td><td class=\"num\">" + Fmt.money(p.amount) + "</td><td>" + Fmt.esc(p.method) + "</td><td class=\"tiny muted\">" + Fmt.esc(p.reference) + "</td><td>" + (p.status === "cancelled" ? UI.badge("Annulé", "red") : UI.badge("Validé", "green")) + "</td></tr>"
      ), { empty: "Aucun paiement enregistré." }) + "</section>" +
      '<section class="card">' + UI.cardHead("Frais applicables") +
      '<div class="mini-list">' + applicable.map((f) => {
        const paid = pays.some((p) => p.feeId === f.id && p.status !== "cancelled");
        return '<div class="list-line"><div class="meta"><strong>' + Fmt.esc(f.label) + "</strong><span>" + (f.mandatory ? "Obligatoire" : "Optionnel") + " · échéance " + Fmt.date(f.due) + "</span></div>" +
          '<div style="text-align:right"><div class="strong small">' + Fmt.money(f.amount) + "</div>" + (f.mandatory ? (paid ? UI.badge("Payé", "green") : UI.badge("Non payé", "red")) : UI.badge("Optionnel", "neutral")) + "</div></div>";
      }).join("") + "</div>" +
      '<div class="alert alert-info mt-16">' + Icon("info", 17) + "<div>Pour toute question sur un paiement ou un reçu, contactez le secrétariat au " + Fmt.esc(Store.school().phone) + ".</div></div></section></div>"
    );
  }

  function teacherFinance(user) {
    const classes = Store.teacherClasses(user);
    const rows = classes.map((c) => ({ c, fin: Store.classFinancials(c.id) }));
    const totalExpected = rows.reduce((s, r) => s + r.fin.expected, 0);
    const totalPaid = rows.reduce((s, r) => s + r.fin.paid, 0);
    const rate = totalExpected ? (totalPaid / totalExpected) * 100 : 0;
    return (
      UI.pageHead("Finances de mes classes", "Suivez l'état financier des classes où vous intervenez.",
        '<span class="badge badge-blue">' + classes.length + " classe(s)</span>") +
      '<div class="stat-grid">' +
      UI.stat({ label: "Montant attendu", value: Fmt.money(totalExpected), sub: "Classes concernées", icon: "receipt", tone: "primary" }) +
      UI.stat({ label: "Montant encaissé", value: Fmt.money(totalPaid), sub: "Paiements validés", icon: "checkCircle", tone: "green" }) +
      UI.stat({ label: "Solde restant", value: Fmt.money(Math.max(0, totalExpected - totalPaid)), sub: "À recouvrer", icon: "wallet", tone: "accent" }) +
      UI.stat({ label: "Taux moyen", value: Math.round(rate) + "%", sub: "Recouvrement global", icon: "chart", tone: "blue" }) +
      "</div>" +
      '<div class="card table-card mt-24">' + UI.cardHead("Détail par classe") +
      UI.table(["Classe", "Effectif", "Attendu", "Encaissé", "Solde", "Taux"], rows.map((r) =>
        "<tr><td><strong>" + Fmt.esc(r.c.name) + "</strong><div class=\"tiny muted\">" + Fmt.esc(r.c.room) + "</div></td>" +
        '<td class="num">' + r.fin.students + "</td>" +
        '<td class="num">' + Fmt.money(r.fin.expected) + "</td>" +
        '<td class="num">' + Fmt.money(r.fin.paid) + "</td>" +
        '<td class="num">' + Fmt.money(r.fin.balance) + "</td>" +
        '<td style="min-width:150px">' + UI.progress(r.fin.rate, r.fin.rate >= 60 ? "green" : "accent", true) + '<div class="tiny muted">' + Math.round(r.fin.rate) + "%</div></td></tr>"
      ), { empty: "Aucune classe affectée." }) + "</div>" +
      '<div class="grid cols-2 mt-24">' + rows.map((r) => {
        const debtors = Store.classStudents(r.c.id).map((st) => ({ st, fin: Store.studentFinancials(st) })).filter((x) => x.fin.balance > 0).slice(0, 5);
        return '<section class="card">' + UI.cardHead(r.c.name, '<span class="badge ' + (r.fin.rate >= 60 ? "badge-green" : "badge-accent") + '">' + Math.round(r.fin.rate) + "% réglé</span>", r.fin.students + " élèves · " + Fmt.money(r.fin.balance) + " restant") +
          (debtors.length ? '<div class="mini-list">' + debtors.map((d) => '<div class="list-line"><div class="meta"><strong>' + Fmt.esc(Store.studentName(d.st)) + "</strong><span>Reste " + Fmt.money(d.fin.balance) + "</span></div>" + UI.badge(Math.round(d.fin.rate) + "%", d.fin.rate > 50 ? "accent" : "red") + "</div>").join("") + "</div>" : UI.empty("checkCircle", "Tout est à jour", "Aucun solde en attente dans cette classe.")) +
          "</section>";
      }).join("") + "</div>"
    );
  }

  function adminFinance(user) {
    const overview = Store.financeOverview();
    const ranking = Store.classRanking();
    return (
      UI.pageHead("Situation financière", "Vue globale des encaissements et du recouvrement.",
        '<a class="btn btn-outline btn-sm" href="#/app/payments">' + Icon("wallet", 16) + " Paiements</a>" +
        (Store.can(user, "fees.manage") ? '<a class="btn btn-primary btn-sm" href="#/app/fees">' + Icon("receipt", 16) + " Gérer les frais</a>" : "")) +
      '<div class="stat-grid">' +
      UI.stat({ label: "Encaissé", value: Fmt.money(overview.paid), sub: "Total validé", icon: "wallet", tone: "green" }) +
      UI.stat({ label: "Attendu", value: Fmt.money(overview.expected), sub: "Frais obligatoires", icon: "receipt", tone: "primary" }) +
      UI.stat({ label: "Solde restant", value: Fmt.money(overview.balance), sub: "À recouvrer", icon: "alert", tone: "accent" }) +
      UI.stat({ label: "Taux", value: Math.round(overview.rate) + "%", sub: "Recouvrement", icon: "chart", tone: "blue" }) +
      "</div>" +
      '<div class="grid cols-2-1 mt-24"><section class="card">' + UI.cardHead("Évolution des encaissements") + Dashboard.financeChart() + "</section>" +
      '<section class="card">' + UI.cardHead("Moyens de paiement") + Dashboard.methodDonut() + "</section></div>" +
      '<div class="card table-card mt-24">' + UI.cardHead("Recouvrement par classe") +
      UI.table(["Classe", "Effectif", "Attendu", "Encaissé", "Solde", "Taux"], ranking.map((r) =>
        "<tr><td><strong>" + Fmt.esc(r.klass.name) + "</strong></td><td class=\"num\">" + r.students + "</td><td class=\"num\">" + Fmt.money(r.expected) + "</td><td class=\"num\">" + Fmt.money(r.paid) + "</td><td class=\"num\">" + Fmt.money(r.balance) + "</td>" +
        '<td style="min-width:140px">' + UI.progress(r.rate, r.rate >= 60 ? "green" : "accent", true) + '<div class="tiny muted">' + Math.round(r.rate) + "%</div></td></tr>"
      )) + "</div>"
    );
  }

  /* ------------------------------ Annonces -------------------------------- */
  V.announcements = function (user) {
    const g = guard(user, "announcements.view"); if (g) return UI.pageHead("Annonces & communiqués") + g;
    const list = Store.announcementsFor(user);
    return (
      UI.pageHead("Annonces & communiqués", "Les informations publiées par le lycée et l'administration.",
        (Store.can(user, "announcements.publish") ? '<button class="btn btn-primary btn-sm" type="button" data-act="openAnnouncementForm">' + Icon("plus", 16) + " Publier une annonce</button>" : "")) +
      '<div class="announce-list">' +
      (list.length ? list.map((a) => {
        const unread = !(a.seenBy || []).includes(user.id) && a.audience.scope !== "public";
        return '<article class="announce-item">' +
          '<div class="announce-top">' + (a.pinned ? '<span class="badge badge-accent">Épinglé</span>' : "") +
          '<span class="badge badge-primary">' + Fmt.esc(a.category) + "</span>" +
          (unread ? '<span class="badge badge-red badge-dot">Nouveau</span>' : "") +
          '<span class="small muted">' + Fmt.date(a.date, "long") + "</span></div>" +
          "<h3>" + Fmt.esc(a.title) + "</h3><p>" + Fmt.esc(a.excerpt) + "</p>" +
          '<div class="announce-meta"><span>' + Icon("user", 13) + " " + Fmt.esc(Store.userName(a.authorId)) + "</span><span>" + Icon("users", 13) + " " + Fmt.esc(Store.audienceLabel(a)) + "</span>" +
          '<div class="announce-actions"><button class="btn btn-sm btn-soft" type="button" data-act="readAnnouncement" data-id="' + a.id + '">Lire</button>' +
          ((Store.can(user, "announcements.publish") && (user.role === "admin" || a.authorId === user.id || user.role === "director")) ? '<button class="btn btn-sm btn-ghost" type="button" data-act="deleteAnnouncement" data-id="' + a.id + '">Supprimer</button>' : "") +
          "</div></div></article>";
      }).join("") : UI.empty("megaphone", "Aucune annonce pour le moment", "Les prochaines communications apparaîtront ici.")) +
      "</div>"
    );
  };

  /* ------------------------------ Actions --------------------------------- */
  App.act("pickFinanceChild", function (el) {
    App.state.financeChild = el.dataset.id;
    App.refresh();
  });

  App.act("readAnnouncement", function (el) {
    const a = Store.announcements().find((x) => x.id === el.dataset.id);
    if (!a) return;
    const user = Store.currentUser();
    if (user) Store.markAnnouncementSeen(a.id, user.id);
    UI.modal({
      title: a.title,
      sub: Fmt.date(a.date, "long") + " · " + Store.userName(a.authorId),
      wide: true,
      body:
        '<div class="announce-top mb-16"><span class="badge badge-primary">' + Fmt.esc(a.category) + "</span>" +
        (a.audience.scope !== "public" ? '<span class="badge badge-neutral">' + Fmt.esc(Store.audienceLabel(a)) + "</span>" : '<span class="badge badge-green">Public</span>') +
        "</div>" +
        '<div class="announce-body" style="border-top:0;padding-top:0;margin-top:0">' + Fmt.esc(a.body || a.excerpt).replace(/\n/g, "<br>") + "</div>",
      footer: '<button class="btn btn-primary" type="button" data-act="closeModal">Fermer</button>',
    });
    // refresh badges in background
    setTimeout(App.refresh, 0);
  });

  App.act("readConvocation", function (el) {
    const c = Store.convocations().find((x) => x.id === el.dataset.id);
    if (!c) return;
    const user = Store.currentUser();
    if (user) Store.ackConvocation(c.id, user.id);
    const st = c.studentId ? Store.student(c.studentId) : null;
    UI.modal({
      title: "Convocation — " + c.motif,
      sub: "Envoyée par " + Store.userName(c.authorId),
      body:
        '<dl class="kv-list">' +
        '<div class="kv"><dt>Motif</dt><dd>' + Fmt.esc(c.motif) + "</dd></div>" +
        '<div class="kv"><dt>Date</dt><dd>' + Fmt.date(c.date, "long") + "</dd></div>" +
        '<div class="kv"><dt>Heure</dt><dd>' + Fmt.esc(c.time) + "</dd></div>" +
        '<div class="kv"><dt>Lieu</dt><dd>' + Fmt.esc(c.place) + "</dd></div>" +
        (st ? '<div class="kv"><dt>Élève concerné</dt><dd>' + Fmt.esc(Store.studentName(st)) + "</dd></div>" : "") +
        '<div class="kv"><dt>Destinataires</dt><dd>' + Fmt.esc(Store.convocationTargetLabel(c)) + "</dd></div>" +
        "</dl>" +
        (c.message ? '<div class="announce-body">' + Fmt.esc(c.message).replace(/\n/g, "<br>") + "</div>" : ""),
      footer: '<button class="btn btn-primary" type="button" data-act="closeModal">J\'ai pris connaissance</button>',
    });
    setTimeout(App.refresh, 0);
  });

  App.act("deleteAnnouncement", function (el) {
    const a = Store.announcements().find((x) => x.id === el.dataset.id);
    if (!a) return;
    UI.confirm({
      title: "Supprimer l'annonce",
      text: "L'annonce « " + a.title + " » sera retirée de l'espace des utilisateurs.",
      danger: true,
      confirmLabel: "Supprimer",
      onConfirm: function () {
        Store.removeAnnouncement(a.id, Store.currentUser().id);
        UI.closeModal();
        UI.toast("Annonce supprimée.");
        App.refresh();
      },
    });
  });

  document.addEventListener("input", function (e) {
    const el = e.target.closest("[data-live-filter='teacherQuery']");
    if (!el) return;
    App.state.teacherQuery = el.value;
    const route = (location.hash.replace(/^#/, "") || "");
    if (route === "/app/teachers") {
      // light refresh while preserving focus
      const pos = el.selectionStart;
      App.refresh();
      const next = document.querySelector("[data-live-filter='teacherQuery']");
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    }
  });
})();
