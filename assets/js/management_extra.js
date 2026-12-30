/* Suite gestion : élèves, utilisateurs, paramètres, audit, rapports, progressions-review, actions communication. */
(function () {
  "use strict";
  const V = window.Views;
  const W = window.Widgets;
  const tone = (n) => window.Widgets.toneForName(n);
  function denied(title, msg) { return UI.pageHead(title || "Accès restreint") + UI.empty("lock", "Accès non autorisé", msg || "Cette fonctionnalité n'est pas disponible pour votre profil.", '<a class="btn btn-outline" href="#/app">Retour</a>'); }
  function can(user, perm) { return Store.can(user, perm); }

  /* =============================== Élèves ================================ */
  V.students = function (user) {
    if (!can(user, "students.view")) return denied("Élèves & inscriptions");
    const classes = Store.classes();
    const classId = App.state.studentsClass || "";
    const q = (App.state.studentsQuery || "").toLowerCase();
    const list = Store.students().filter((s) => {
      if (classId && s.classId !== classId) return false;
      if (q && !(s.firstName + " " + s.lastName + " " + s.matricule + " " + Store.className(s.classId)).toLowerCase().includes(q)) return false;
      return true;
    });
    return (
      UI.pageHead("Élèves & inscriptions", "Consultez les dossiers élèves et gérez les inscriptions.",
        (can(user, "students.manage") ? '<button class="btn btn-primary btn-sm" type="button" data-act="openStudentForm">' + Icon("plus", 16) + " Nouvelle inscription</button>" : "")) +
      '<div class="filter-row"><div class="search-box">' + Icon("search", 17) + '<input class="input" type="search" placeholder="Rechercher un élève, un matricule..." value="' + Fmt.esc(App.state.studentsQuery || "") + '" data-live-filter="studentsQuery"></div>' +
      '<select class="input" style="width:auto;min-width:170px" data-act="studentsClassPick"><option value="">Toutes les classes</option>' + classes.map((c) => '<option value="' + c.id + '"' + (c.id===classId?" selected":"") + ">" + Fmt.esc(c.name) + "</option>").join("") + '</select>' +
      '<span class="result-count">' + list.length + ' élève(s)</span></div>' +
      '<div class="card table-card">' + UI.cardHead("Liste des élèves") +
      UI.table(["Élève", "Classe", "Matricule", "Parent / tuteur", "Statut", "Actions"], list.map((st) =>
        "<tr><td>" + W.studentCell(st, Fmt.date(st.birth)) + "</td>" +
        "<td>" + Fmt.esc(Store.className(st.classId)) + "</td>" +
        '<td class="small muted">' + Fmt.esc(st.matricule) + "</td>" +
        "<td><div class=\"small\">" + Fmt.esc(Store.parentName(st)) + "</div><div class=\"tiny muted\">" + Fmt.esc(st.guardianPhone || "") + "</div></td>" +
        "<td>" + UI.statusBadge(st.status) + "</td>" +
        '<td class="actions"><a class="btn btn-sm btn-soft" href="#/app/child/' + st.id + '">Dossier</a> <a class="btn btn-sm btn-ghost" href="#/app/bulletin/' + st.id + '">Bulletin</a>' +
        (can(user, "students.manage") ? ' <button class="icon-btn" type="button" data-act="openStudentForm" data-id="' + st.id + '" title="Modifier">' + Icon("edit", 16) + '</button>' : '') +
        "</td></tr>"
      ), { empty: "Aucun élève trouvé." }) + "</div>"
    );
  };

  App.act("studentsClassPick", function (el) { App.state.studentsClass = el.value; App.refresh(); });
  document.addEventListener("input", function (e) {
    const el = e.target.closest("[data-live-filter='studentsQuery']");
    if (!el) return;
    App.state.studentsQuery = el.value;
    if ((location.hash.replace(/^#/, "") || "") === "/app/students") {
      const pos = el.selectionStart; App.refresh();
      const next = document.querySelector("[data-live-filter='studentsQuery']");
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    }
  });

  App.act("openStudentForm", function (el) {
    const user = Store.currentUser();
    if (!can(user, "students.manage")) return UI.toast("Action non autorisée.", "error");
    const st = el.dataset.id ? Store.student(el.dataset.id) : null;
    const classes = Store.classes();
    const parents = Store.users().filter((u) => u.role === "parent");
    const body = '<form id="studentForm"><div class="form-grid">' +
      UI.field({ label: "Prénom", name: "firstName", value: st ? st.firstName : "", required: true }) +
      UI.field({ label: "Nom", name: "lastName", value: st ? st.lastName : "", required: true }) +
      UI.field({ label: "Matricule", name: "matricule", value: st ? st.matricule : Store.nextMatricule() }) +
      UI.field({ label: "Date de naissance", name: "birth", type: "date", value: st ? st.birth : "" }) +
      UI.field({ label: "Sexe", name: "gender", type: "select", value: st ? st.gender : "F", options: [{ value: "F", label: "Féminin" }, { value: "M", label: "Masculin" }] }) +
      UI.field({ label: "Classe", name: "classId", type: "select", required: true, value: st ? st.classId : "", options: classes.map((c) => ({ value: c.id, label: c.name })), placeholder: "Choisir une classe" }) +
      UI.field({ label: "Statut", name: "status", type: "select", value: st ? st.status : "Inscrit", options: ["Inscrit", "En attente", "Archivé"] }) +
      UI.field({ label: "Date d'inscription", name: "enrolledAt", type: "date", value: st ? st.enrolledAt : Fmt.todayISO() }) +
      UI.field({ label: "Nom du parent / tuteur", name: "guardianName", value: st ? st.guardianName : "", cls: "full" }) +
      UI.field({ label: "Téléphone du tuteur", name: "guardianPhone", value: st ? st.guardianPhone : "" }) +
      UI.field({ label: "Adresse", name: "address", value: st ? st.address : "Bangui" }) +
      '</div>' +
      '<div class="field"><label class="label">Associer un compte parent (facultatif)</label><select class="input" name="parentId"><option value="">— Aucun —</option>' +
      parents.map((p) => '<option value="' + p.id + '"' + (st && (st.parentIds||[]).includes(p.id) ? " selected" : "") + ">" + Fmt.esc(p.name) + " (" + Fmt.esc(p.email) + ")</option>").join("") +
      "</select></div></form>";
    UI.modal({
      title: st ? "Modifier le dossier élève" : "Nouvelle inscription",
      sub: st ? Store.studentName(st) : "Renseignez les informations de l'élève.",
      body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveStudent" data-id="' + (st ? st.id : "") + '">Enregistrer</button>'
    });
  });

  App.act("saveStudent", function (el) {
    const user = Store.currentUser();
    if (!can(user, "students.manage")) return UI.toast("Action non autorisée.", "error");
    const form = document.getElementById("studentForm");
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.firstName || !data.lastName || !data.classId) return UI.toast("Prénom, nom et classe sont obligatoires.", "error");
    const patch = {
      firstName: data.firstName.trim(), lastName: data.lastName.trim(), matricule: data.matricule || Store.nextMatricule(),
      birth: data.birth || "", gender: data.gender || "F", classId: data.classId, status: data.status || "Inscrit",
      enrolledAt: data.enrolledAt || Fmt.todayISO(), guardianName: data.guardianName || "", guardianPhone: data.guardianPhone || "",
      address: data.address || "", parentIds: data.parentId ? [data.parentId] : (el.dataset.id ? (Store.student(el.dataset.id).parentIds || []) : [])
    };
    const res = el.dataset.id ? Store.updateStudent(el.dataset.id, patch, user.id) : Store.addStudent(patch, user.id);
    if (!res.ok) return UI.toast(res.error, "error");
    UI.closeModal(); UI.toast(el.dataset.id ? "Dossier mis à jour." : "Élève inscrit avec succès."); App.refresh();
  });

  /* ============================ Utilisateurs ============================= */
  V.users = function (user) {
    if (!can(user, "users.manage")) return denied("Utilisateurs & droits");
    const q = (App.state.userQuery || "").toLowerCase();
    const roleFilter = App.state.userRoleFilter || "";
    const list = Store.users().filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (q && !(u.name + " " + u.email + " " + Store.roleLabel(u.role)).toLowerCase().includes(q)) return false;
      return true;
    });
    return (
      UI.pageHead("Utilisateurs & droits", "Créez des comptes, activez/désactivez les accès et attribuez des fonctionnalités.",
        '<button class="btn btn-primary btn-sm" type="button" data-act="openUserForm">' + Icon("plus", 16) + " Ajouter un utilisateur</button>") +
      '<div class="alert alert-info">' + Icon("shield", 17) + "<div>L'administrateur gère les comptes et les droits, mais ne peut pas modifier les paiements ni les frais de scolarité. Le compte du Directeur est protégé et modifiable uniquement par lui-même.</div></div>" +
      '<div class="filter-row"><div class="search-box">' + Icon("search", 17) + '<input class="input" type="search" placeholder="Rechercher un utilisateur..." value="' + Fmt.esc(App.state.userQuery || "") + '" data-live-filter="userQuery"></div>' +
      '<select class="input" style="width:auto;min-width:170px" data-act="userRoleFilter"><option value="">Tous les rôles</option>' + Object.keys(Store.ROLES).map((r) => '<option value="' + r + '"' + (roleFilter===r?" selected":"") + ">" + Store.ROLES[r] + "</option>").join("") + '</select>' +
      '<span class="result-count">' + list.length + ' compte(s)</span></div>' +
      '<div class="card table-card">' + UI.cardHead("Comptes") +
      UI.table(["Utilisateur", "Rôle", "Contact", "Statut", "Droits", "Actions"], list.map((u) =>
        "<tr><td><div class=\"cell-main\">" + UI.userAvatar(u,{size:"sm"}) + "<div class=\"meta\"><strong>" + Fmt.esc(u.name) + "</strong><span>" + Fmt.esc(u.email) + "</span></div></div></td>" +
        "<td>" + UI.roleBadge(u.role) + "</td>" +
        "<td class=\"small muted\">" + Fmt.esc(u.phone || "—") + "</td>" +
        "<td>" + (u.pendingApproval ? UI.badge("À valider", "accent") : u.active === false ? UI.badge("Désactivé", "red") : UI.badge("Actif", "green")) + (u.protected ? ' ' + UI.badge("Protégé", "accent") : "") + "</td>" +
        "<td class=\"small muted\">" + ((u.grant||[]).length ? "+" + u.grant.length + " ajout(s)" : "") + ((u.deny||[]).length ? " -" + u.deny.length + " retrait(s)" : "") + ((!((u.grant||[]).length) && !((u.deny||[]).length)) ? "Par défaut" : "") + "</td>" +
        '<td class="actions"><button class="btn btn-sm btn-soft" type="button" data-act="openUserForm" data-id="' + u.id + '">Gérer</button></td></tr>'
      )) + "</div>"
    );
  };

  App.act("userRoleFilter", function (el) { App.state.userRoleFilter = el.value; App.refresh(); });
  document.addEventListener("input", function (e) {
    const el = e.target.closest("[data-live-filter='userQuery']");
    if (!el) return;
    App.state.userQuery = el.value;
    if ((location.hash.replace(/^#/, "") || "") === "/app/users") {
      const pos = el.selectionStart; App.refresh();
      const next = document.querySelector("[data-live-filter='userQuery']");
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    }
  });

  App.act("openUserForm", function (el) {
    const actor = Store.currentUser();
    if (!can(actor, "users.manage")) return UI.toast("Action non autorisée.", "error");
    const u = el.dataset.id ? Store.user(el.dataset.id) : null;
    if (u && u.protected && actor.id !== u.id) return UI.toast("Le compte du Directeur est protégé. Seul le Directeur peut le modifier.", "error");
    const roleOptions = Object.keys(Store.ROLES).filter((r) => r !== "director").map((r) => ({ value: r, label: Store.ROLES[r] }));
    const featureChecks = Store.FEATURES.map((f) => {
      const base = (Store.ROLE_PERMS[u ? u.role : "staff"] || []).includes(f.key);
      const granted = u && (u.grant || []).includes(f.key);
      const deniedF = u && (u.deny || []).includes(f.key);
      const effective = base ? !deniedF : granted;
      const blocked = (u ? u.role : "admin") === "admin" && Store.ADMIN_BLOCKED.includes(f.key);
      return '<label class="check-line" style="margin:4px 0"><input type="checkbox" name="perms[]" value="' + f.key + '" ' + (effective ? "checked" : "") + (blocked ? " disabled" : "") + '> <span>' + Fmt.esc(f.label) + (blocked ? ' <span class="tiny muted">(bloqué admin)</span>' : "") + (base ? ' <span class="tiny muted">(par défaut)</span>' : "") + '</span></label>';
    }).join("");
    const classes = Store.classes();
    const subjects = Store.subjects();
    const body = '<form id="userForm"><div class="form-grid">' +
      UI.field({ label: "Nom complet", name: "name", value: u ? u.name : "", required: true }) +
      UI.field({ label: "E-mail", name: "email", type: "email", value: u ? u.email : "", required: true }) +
      UI.field({ label: "Téléphone", name: "phone", value: u ? u.phone : "" }) +
      (u && u.role === "director" ? UI.field({ label: "Rôle", name: "role", value: "Directeur (protégé)", attrs: "disabled" }) : UI.field({ label: "Rôle", name: "role", type: "select", value: u ? u.role : "staff", options: roleOptions })) +
      UI.field({ label: u ? "Nouveau mot de passe (laisser vide)" : "Mot de passe initial", name: "password", type: "password", placeholder: u ? "Inchangé si vide" : "demo-only", attrs: u ? "" : "" }) +
      UI.field({ label: "Titre / fonction", name: "title", value: u ? (u.title || "") : "" }) +
      '</div>' +
      '<div class="form-grid" id="teacherFields" style="' + ((u && u.role === "teacher") ? "" : "display:none") + '">' +
      UI.field({ label: "Matière", name: "subjectId", type: "select", value: u ? u.subjectId : "", options: [{value:"",label:"—"}].concat(subjects.map((s) => ({ value: s.id, label: s.name }))) }) +
      UI.field({ label: "Taux horaire (FCFA)", name: "rate", type: "number", value: u ? u.rate : 4000 }) +
      '<div class="field full"><label class="label">Classes enseignées</label><div class="grid cols-3" style="gap:0 10px">' + classes.map((c) => '<label class="check-line"><input type="checkbox" name="classes[]" value="' + c.id + '" ' + (u && (u.classes||[]).includes(c.id) ? "checked" : "") + '> <span>' + Fmt.esc(c.name) + '</span></label>').join("") + '</div></div>' +
      '</div>' +
      (u && u.pendingApproval ? '<div class="alert alert-info mt-12">' + Icon("shield", 16) + '<div>Cette demande d’accès (' + Fmt.esc(Store.roleLabel(u.role)) + ') est en attente. Vérifiez l’identité et les droits avant de cocher l’activation.</div></div>' : '') +
      '<label class="check-line"><input type="checkbox" name="active" ' + (!u || u.active !== false ? "checked" : "") + '> <span>' + (u && u.pendingApproval ? "Approuver et activer ce compte" : "Compte actif") + '</span></label>' +
      '<div class="form-section"><h3>Fonctionnalités attribuées</h3><div class="tiny muted mb-8">Cochez les fonctionnalités accessibles à ce compte. Les cases marquées "par défaut" correspondent au rôle.</div><div class="grid cols-2" style="gap:0 14px">' + featureChecks + '</div></div>' +
      '</form>';
    UI.modal({
      title: u ? "Gérer le compte" : "Ajouter un utilisateur",
      sub: u ? (u.email + (u.protected ? " · Compte protégé" : "")) : "Créez un compte et attribuez ses fonctionnalités.",
      wide: true,
      body,
      footer: (u && u.id !== actor.id && !u.protected ? '<button class="btn btn-danger" type="button" data-act="toggleUserActive" data-id="' + u.id + '">' + (u.active === false ? "Réactiver" : "Désactiver") + '</button><span class="grow"></span>' : '<span class="grow"></span>') +
        '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveUser" data-id="' + (u ? u.id : "") + '">Enregistrer</button>',
      onMount(root) {
        const roleSel = root.querySelector('[name="role"]');
        const teacherFields = root.querySelector('#teacherFields');
        if (roleSel && teacherFields) roleSel.addEventListener('change', () => { teacherFields.style.display = roleSel.value === 'teacher' ? '' : 'none'; });
      }
    });
  });

  App.act("saveUser", function (el) {
    const actor = Store.currentUser();
    if (!can(actor, "users.manage") && !(el.dataset.id && actor.id === el.dataset.id)) return UI.toast("Action non autorisée.", "error");
    const form = document.getElementById("userForm");
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    const perms = fd.getAll("perms[]");
    const classes = fd.getAll("classes[]");
    if (!data.name || !data.email) return UI.toast("Nom et e-mail sont obligatoires.", "error");
    const role = el.dataset.id && Store.user(el.dataset.id) && Store.user(el.dataset.id).role === "director" ? "director" : (data.role || "staff");
    const base = Store.ROLE_PERMS[role] || [];
    const grant = perms.filter((p) => !base.includes(p));
    const deny = base.filter((p) => !perms.includes(p));
    const patch = {
      name: data.name.trim(), email: data.email.trim(), phone: data.phone || "", title: data.title || "",
      active: !!data.active, pendingApproval: data.active ? false : !!(Store.user(el.dataset.id) && Store.user(el.dataset.id).pendingApproval), grant, deny, classes, subjectId: data.subjectId || null, rate: Number(data.rate) || 0,
    };
    if (!el.dataset.id) {
      if (role === "director") return UI.toast("Le compte du Directeur ne peut pas être créé ici.", "error");
      const res = Store.createUser({ ...patch, role, password: data.password || "demo-only" }, actor.id);
      if (!res.ok) return UI.toast(res.error, "error");
      UI.closeModal(); UI.toast("Utilisateur créé."); App.refresh(); return;
    }
    if (data.password && data.password.length >= 6) {
      const pass = Store.changePassword(el.dataset.id, undefined, data.password, actor.id);
      // changePassword requires old password in our API; do direct patch for admin reset
      const db = JSON.parse(localStorage.getItem("lp_db_v1"));
      const target = db.users.find((x) => x.id === el.dataset.id);
      if (target) { target.password = data.password; localStorage.setItem("lp_db_v1", JSON.stringify(db)); }
      window.location.hash = window.location.hash; // keep
    }
    // reload fresh for password case
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    const target = db.users.find((x) => x.id === el.dataset.id);
    if (!target) return UI.toast("Utilisateur introuvable.", "error");
    if (target.protected && actor.id !== target.id) return UI.toast("Compte Directeur protégé.", "error");
    if (data.email) {
      const email = String(data.email).trim().toLowerCase();
      if (db.users.some((x) => x.id !== el.dataset.id && String(x.email).toLowerCase() === email)) return UI.toast("Cet e-mail est déjà utilisé.", "error");
      patch.email = email;
    }
    if (data.password && data.password.length >= 6) patch.password = data.password;
    Object.assign(target, patch);
    db.audit.unshift({ id: "audit_" + Math.random().toString(36).slice(2,9), at: new Date().toISOString(), actorId: actor.id, action: "user.update", details: "Mise à jour du compte " + target.name + "." });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.closeModal(); UI.toast("Compte mis à jour."); window.location.reload();
  });

  App.act("toggleUserActive", function (el) {
    const actor = Store.currentUser();
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    const u = db.users.find((x) => x.id === el.dataset.id);
    if (!u || u.protected) return UI.toast("Action impossible sur ce compte.", "error");
    u.active = u.active === false ? true : false;
    db.audit.unshift({ id: "audit_" + Math.random().toString(36).slice(2,9), at: new Date().toISOString(), actorId: actor.id, action: "user.toggle", details: (u.active ? "Réactivation" : "Désactivation") + " du compte " + u.name + "." });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.closeModal(); UI.toast(u.active ? "Compte réactivé." : "Compte désactivé."); window.location.reload();
  });

  /* ============================== Paramètres ============================= */
  V.settings = function (user) {
    if (!can(user, "settings.manage")) return denied("Paramètres du lycée");
    const school = Store.school();
    return (
      UI.pageHead("Paramètres du lycée", "Informations générales de l'établissement et configuration de base.",
        '<button class="btn btn-outline btn-sm" type="button" data-act="resetDemo">' + Icon("refresh", 16) + " Réinitialiser la démo</button>") +
      '<div class="grid cols-2-1"><section class="card">' + UI.cardHead("Informations de l'établissement") +
      '<form data-form="saveSettings"><div class="form-grid">' +
      UI.field({ label: "Nom de l'établissement", name: "name", value: school.name, required: true, cls: "full" }) +
      UI.field({ label: "Devise", name: "motto", value: school.motto, cls: "full" }) +
      UI.field({ label: "Année scolaire", name: "year", value: school.year }) +
      UI.field({ label: "Période active", name: "term", value: school.term }) +
      UI.field({ label: "Téléphone", name: "phone", value: school.phone }) +
      UI.field({ label: "E-mail", name: "email", value: school.email }) +
      UI.field({ label: "Adresse", name: "address", value: school.address, cls: "full" }) +
      UI.field({ label: "Horaires", name: "hours", value: school.hours, cls: "full" }) +
      '</div><div class="form-actions"><button class="btn btn-primary" type="submit">' + Icon("check", 16) + ' Enregistrer</button></div></form></section>' +
      '<section class="card">' + UI.cardHead("Aperçu") +
      '<dl class="kv-list">' +
      [['Établissement', school.name], ['Ville', school.city], ['Année', school.year], ['Période', school.term], ['Classes', Store.classes().length], ['Matières', Store.subjects().length], ['Utilisateurs', Store.users().length]].map((f) => '<div class="kv"><dt>' + f[0] + '</dt><dd>' + Fmt.esc(String(f[1])) + '</dd></div>').join("") +
      '</dl><div class="form-section"><h3>Classes</h3><div class="mini-list">' + Store.classes().map((c) => '<div class="list-line"><div class="meta"><strong>' + Fmt.esc(c.name) + '</strong><span>' + Fmt.esc(c.room) + ' · ' + Store.classStudents(c.id).length + ' élèves</span></div><span class="tag">' + Fmt.esc(c.level) + '</span></div>').join("") + '</div></div></section></div>'
    );
  };

  App.form("saveSettings", function (data) {
    const user = Store.currentUser();
    if (!can(user, "settings.manage")) return UI.toast("Action non autorisée.", "error");
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    Object.assign(db.school, { name: data.name, motto: data.motto, year: data.year, term: data.term, phone: data.phone, email: data.email, address: data.address, hours: data.hours });
    db.audit.unshift({ id:"audit_"+Math.random().toString(36).slice(2,9), at:new Date().toISOString(), actorId:user.id, action:"settings.update", details:"Paramètres de l'établissement mis à jour." });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.toast("Paramètres enregistrés."); window.location.reload();
  });

  App.act("resetDemo", function () {
    UI.confirm({ title: "Réinitialiser la démonstration", text: "Toutes les données locales (paiements ajoutés, messages, notes, utilisateurs créés) seront remplacées par le jeu de démonstration initial.", danger: true, confirmLabel: "Réinitialiser", onConfirm: function () {
      Store.reset(); UI.closeModal(); UI.toast("Démonstration réinitialisée."); location.hash = "#/"; window.location.reload();
    }});
  });

  /* ================================ Audit ================================ */
  V.audit = function (user) {
    if (!can(user, "audit.view")) return denied("Journal d'audit");
    let list = Store.audit();
    const isAdmin = user.role === "admin";
    if (isAdmin) {
      list = list.filter((a) => {
        const actor = Store.user(a.actorId);
        return !(actor && actor.role === "secretary");
      });
    }
    const exportBtn = isAdmin
      ? '<div class="flex gap-8" style="flex-wrap:wrap">' +
          '<button class="btn btn-outline btn-sm" type="button" data-act="exportData" data-kind="students">' + Icon("download", 16) + ' Exporter \u00e9l\u00e8ves</button>' +
          '<button class="btn btn-outline btn-sm" type="button" data-act="exportData" data-kind="users">' + Icon("download", 16) + ' Exporter utilisateurs</button>' +
          '<button class="btn btn-outline btn-sm" type="button" data-act="exportData" data-kind="payments">' + Icon("download", 16) + ' Exporter paiements</button>' +
        '</div>'
      : '';
    return (
      UI.pageHead("Journal d'audit", isAdmin ? "Historique des actions sensibles (les op\u00e9rations du secr\u00e9tariat sont r\u00e9serv\u00e9es \u00e0 la direction)." : "Historique des actions sensibles effectu\u00e9es sur la plateforme.", exportBtn) +
      '<div class="card table-card">' + UI.cardHead("Activit\u00e9 r\u00e9cente", '<span class="small muted">' + list.length + ' \u00e9v\u00e9nement(s)</span>') +
      UI.table(["Date", "Utilisateur", "Action", "D\u00e9tail"], list.map((a) =>
        "<tr><td class=\"small muted nowrap\">" + Fmt.dateTime(a.at) + "</td><td>" + Fmt.esc(Store.userName(a.actorId)) + "</td><td><span class=\"tag\">" + Fmt.esc(a.action) + "</span></td><td class=\"small\">" + Fmt.esc(a.details) + "</td></tr>"
      ), { empty: "Aucune activit\u00e9 enregistr\u00e9e." }) + "</div>"
    );
  };

  /* ================================ Rapports ============================= */
  V.reports = function (user) {
    if (!can(user, "finance.view") && !can(user, "payments.view")) return denied("Rapports & statistiques");
    const overview = Store.financeOverview();
    const ranking = Store.classRanking();
    const debtors = Store.debtors(8);
    const classes = Store.classes();
    return (
      UI.pageHead("Rapports & statistiques", "Suivi des paiements, recouvrement, inscriptions et résultats.",
        '<button class="btn btn-outline btn-sm" type="button" data-act="exportPayments">' + Icon("download", 16) + " Export paiements CSV</button>") +
      '<div class="stat-grid">' +
      UI.stat({ label: "Taux de recouvrement", value: Math.round(overview.rate) + "%", sub: Fmt.money(overview.paid) + " encaissés", icon: "chart", tone: "green" }) +
      UI.stat({ label: "Reste à recouvrer", value: Fmt.money(overview.balance), sub: "Sur " + Fmt.money(overview.expected), icon: "wallet", tone: "accent" }) +
      UI.stat({ label: "Inscriptions", value: overview.students, sub: overview.pendingInscriptions + " en attente", icon: "cap", tone: "blue" }) +
      UI.stat({ label: "Paiements valides", value: overview.paymentsCount, sub: "Transactions comptabilisées", icon: "receipt", tone: "primary" }) +
      "</div>" +
      '<div class="grid cols-2-1 mt-24"><section class="card">' + UI.cardHead("Encaissements mensuels") + Dashboard.financeChart() + "</section>" +
      '<section class="card">' + UI.cardHead("Répartition par mode") + Dashboard.methodDonut() + "</section></div>" +
      '<div class="grid cols-2 mt-24"><section class="card table-card">' + UI.cardHead("Recouvrement par classe") +
      UI.table(["Classe", "Attendu", "Encaissé", "Taux"], ranking.map((r) =>
        "<tr><td><strong>" + Fmt.esc(r.klass.name) + "</strong><div class=\"tiny muted\">" + r.students + " élèves</div></td><td class=\"num\">" + Fmt.money(r.expected) + "</td><td class=\"num\">" + Fmt.money(r.paid) + "</td>" +
        '<td style="min-width:120px">' + UI.progress(r.rate, r.rate>=60?"green":"accent", true) + '<div class="tiny muted">' + Math.round(r.rate) + "%</div></td></tr>"
      )) + "</section>" +
      '<section class="card">' + UI.cardHead("Soldes en attente (prioritaires)") +
      (debtors.length ? '<div class="mini-list">' + debtors.map((d) => '<div class="list-line"><div class="meta"><strong>' + Fmt.esc(Store.studentName(d.student)) + '</strong><span>' + Fmt.esc(Store.className(d.student.classId)) + '</span></div><div style="text-align:right"><div class="strong small" style="color:var(--red)">' + Fmt.money(d.fin.balance) + '</div><div class="tiny muted">' + Math.round(d.fin.rate) + '% réglé</div></div></div>').join("") + '</div>' : UI.empty("checkCircle", "Aucun solde en attente", "Tous les élèves sont à jour.")) +
      "</section></div>" +
      '<div class="card table-card mt-24">' + UI.cardHead("Moyennes par classe (" + Store.school().term + ")") +
      UI.table(["Classe", "Effectif", "Moyenne de classe", "Taux recouvrement", "Prof. principal"], classes.map((c) => {
        const avg = Store.classAverage(c.id, Store.school().term);
        const fin = Store.classFinancials(c.id);
        return "<tr><td><strong>" + Fmt.esc(c.name) + "</strong></td><td class=\"num\">" + Store.classStudents(c.id).length + "</td><td class=\"num\">" + (avg !== null ? '<span class="avg-badge ' + W.avgClass(avg) + '">' + Fmt.eight(avg) + "</span>" : "—") + "</td><td class=\"num\">" + Math.round(fin.rate) + "%</td><td class=\"small\">" + Fmt.esc(Store.userName(c.titulaireId)) + "</td></tr>";
      })) + "</div>"
    );
  };

  /* ========================= Contrôle progressions ======================= */
  V["progression-review"] = function (user) {
    if (!can(user, "progressions.view")) return denied("Contrôle des progressions");
    const list = Store.progressionsOverview();
    return (
      UI.pageHead("Contrôle des progressions", "Suivez l'avancement des programmes déclarés par les enseignants.",
        '<span class="badge badge-accent">' + list.filter((p) => !p.validated).length + ' en attente</span>') +
      '<div class="card table-card">' + UI.cardHead("Progressions par enseignant et par classe") +
      UI.table(["Enseignant", "Matière", "Classe", "Avancement", "Heures", "Statut", "Action"], list.map((p) =>
        "<tr><td><div class=\"cell-main\"><span class=\"avatar avatar-sm av-" + tone(p.teacher ? p.teacher.name : "?") + "\">" + Fmt.initials(p.teacher ? p.teacher.name : "?") + "</span><div class=\"meta\"><strong>" + Fmt.esc(p.teacher ? p.teacher.name : "—") + "</strong><span>" + Fmt.esc(p.teacher ? p.teacher.email : "") + "</span></div></div></td>" +
        "<td>" + Fmt.esc(p.subject ? p.subject.name : "—") + "</td>" +
        "<td>" + Fmt.esc(p.klass ? p.klass.name : "—") + "</td>" +
        '<td style="min-width:140px">' + UI.progress(p.pct, p.pct >= 70 ? "green" : "accent", true) + '<div class="tiny muted">' + Math.round(p.pct) + "%</div></td>" +
        '<td class="num small">' + p.done + " / " + p.planned + " h</td>" +
        "<td>" + (p.validated ? UI.badge("Validée", "green") : UI.badge("En attente", "accent")) + "</td>" +
        '<td class="actions">' + (can(user, "progressions.validate") ? '<button class="btn btn-sm ' + (p.validated ? "btn-ghost" : "btn-soft") + '" type="button" data-act="toggleProgressValidation" data-id="' + p.id + '">' + (p.validated ? "Retirer" : "Valider") + '</button>' : '<span class="tiny muted">—</span>') + "</td></tr>"
      )) + "</div>"
    );
  };

  App.act("toggleProgressValidation", function (el) {
    const user = Store.currentUser();
    if (!can(user, "progressions.validate")) return UI.toast("Action non autorisée.", "error");
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    const p = db.progressions.find((x) => x.id === el.dataset.id);
    if (!p) return;
    p.validated = !p.validated;
    db.audit.unshift({ id:"audit_"+Math.random().toString(36).slice(2,9), at:new Date().toISOString(), actorId:user.id, action:"progression.validate", details:(p.validated?"Validation":"Retrait de validation")+" de la progression " + Store.className(p.classId) + "." });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.toast(p.validated ? "Progression validée." : "Validation retirée."); window.location.reload();
  });

  /* ========================= Actions communication ======================= */
  function collectAudience(form) {
    const fd = new FormData(form);
    const scope = fd.get("scope");
    const roles = fd.getAll("roles[]");
    const users = fd.getAll("users[]");
    const classes = fd.getAll("classes[]");
    return { scope, roles, users, classes };
  }

  function targetsFromAudience(aud) {
    const users = Store.users().filter((u) => u.active !== false);
    if (aud.scope === "all") return users.map((u) => u.id);
    if (aud.scope === "roles") return users.filter((u) => (aud.roles || []).includes(u.role)).map((u) => u.id);
    if (aud.scope === "users") return (aud.users || []).slice();
    if (aud.scope === "classes") {
      const ids = new Set();
      const classIds = aud.classes || [];
      users.forEach((u) => {
        if (u.role === "teacher" && (u.classes || []).some((c) => classIds.includes(c))) ids.add(u.id);
        if (u.role === "student") { const st = Store.student(u.studentId); if (st && classIds.includes(st.classId)) ids.add(u.id); }
        if (u.role === "parent") { Store.childrenOf(u.id).forEach((st) => { if (classIds.includes(st.classId)) ids.add(u.id); }); }
        if (u.role === "staff" || u.role === "studies" || u.role === "secretary" || u.role === "director" || u.role === "admin") { /* staff not auto by class */ }
      });
      return [...ids];
    }
    return [];
  }

  App.act("openAnnouncementForm", function () {
    const user = Store.currentUser();
    if (!can(user, "announcements.publish")) return UI.toast("Action non autorisée.", "error");
    const roles = Object.keys(Store.ROLES);
    const classes = Store.classes();
    const body = '<form id="announceForm"><div class="form-grid">' +
      UI.field({ label: "Titre", name: "title", required: true, cls: "full", placeholder: "Titre de l'annonce" }) +
      UI.field({ label: "Catégorie", name: "category", type: "select", options: ["Communiqué", "Actualité", "Info", "Événement"] }) +
      UI.field({ label: "Date", name: "date", type: "date", value: Fmt.todayISO() }) +
      '</div>' +
      UI.field({ label: "Résumé", name: "excerpt", placeholder: "Une phrase de présentation..." , cls:"full"}) +
      UI.field({ label: "Contenu", name: "body", type: "textarea", rows: 6, required: true, placeholder: "Rédigez le contenu de l'annonce..." }) +
      '<div class="form-grid">' +
      UI.field({ label: "Audience", name: "scope", type: "select", options: [{value:"public",label:"Public (page d'accueil)"},{value:"all",label:"Tout le lycée (connectés)"},{value:"roles",label:"Rôles spécifiques"},{value:"classes",label:"Classes spécifiques"},{value:"users",label:"Utilisateurs spécifiques"}] }) +
      '<div class="field"><label class="label">Épingler</label><label class="check-line"><input type="checkbox" name="pinned"> <span>Afficher en priorité</span></label></div>' +
      '</div>' +
      '<div class="field"><label class="label">Rôles (si audience par rôles)</label><div class="role-select-list">' + roles.map((r) => '<label><input type="checkbox" name="roles[]" value="' + r + '"><span>' + Store.ROLES[r] + '</span></label>').join("") + '</div></div>' +
      '<div class="field"><label class="label">Classes (si audience par classes)</label><div class="role-select-list">' + classes.map((c) => '<label><input type="checkbox" name="classes[]" value="' + c.id + '"><span>' + Fmt.esc(c.name) + '</span></label>').join("") + '</div></div>' +
      '</form>';
    UI.modal({ title: "Publier une annonce", sub: "La publication sera visible selon l'audience choisie.", wide: true, body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveAnnouncement">Publier</button>' });
  });

  App.act("saveAnnouncement", function () {
    const user = Store.currentUser();
    if (!can(user, "announcements.publish")) return UI.toast("Action non autorisée.", "error");
    const form = document.getElementById("announceForm");
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    if (!data.title || !data.body) return UI.toast("Titre et contenu sont obligatoires.", "error");
    Store.addAnnouncement({ title: data.title.trim(), category: data.category, date: data.date || Fmt.todayISO(), pinned: !!data.pinned, excerpt: data.excerpt || String(data.body).slice(0, 160), body: data.body.trim(), audience: { scope: data.scope || "public", roles: fd.getAll("roles[]"), classes: fd.getAll("classes[]"), users: [] } }, user.id);
    UI.closeModal(); UI.toast("Annonce publiée."); App.refresh();
  });

  App.act("openMessageForm", function (el) {
    const user = Store.currentUser();
    if (!can(user, "messages.send")) return UI.toast("Action non autorisée.", "error");
    const preTo = el.dataset.to || "";
    const preSubject = el.dataset.subject ? decodeURIComponent(el.dataset.subject) : "";
    const users = Store.users().filter((u) => u.active !== false && u.id !== user.id);
    const roles = Object.keys(Store.ROLES);
    const body = '<form id="messageForm">' +
      '<div class="form-grid">' +
      UI.field({ label: "Destinataires (mode)", name: "targetMode", type: "select", options: [{value:"users",label:"Utilisateurs sélectionnés"},{value:"roles",label:"Par rôle / groupe"},{value:"all",label:"Tout le monde"}] }) +
      UI.field({ label: "Sujet", name: "subject", required: true, value: preSubject, placeholder: "Objet du message" }) +
      '</div>' +
      '<div class="field" id="msgRolesWrap" style="display:none"><label class="label">Rôles / groupes</label><div class="role-select-list">' + roles.map((r) => '<label><input type="checkbox" name="roles[]" value="' + r + '"><span>' + Store.ROLES[r] + '</span></label>').join("") + '</div></div>' +
      '<div class="field" id="msgUsersWrap"><label class="label">Sélectionner les destinataires</label><div class="recipient-box">' + users.map((u) => '<label class="recipient-row"><input type="checkbox" name="users[]" value="' + u.id + '" ' + (u.id===preTo?"checked":"") + '><span class="avatar avatar-sm av-' + tone(u.name) + '">' + Fmt.initials(u.name) + '</span><div class="meta"><strong>' + Fmt.esc(u.name) + '</strong><span>' + Fmt.esc(Store.roleLabel(u.role)) + '</span></div></label>').join("") + '</div></div>' +
      UI.field({ label: "Message", name: "body", type: "textarea", rows: 6, required: true, placeholder: "Écrivez votre message..." }) +
      '</form>';
    UI.modal({ title: "Nouveau message", sub: "Envoyez un message à un utilisateur ou à un groupe.", wide: true, body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveMessage">' + Icon("send", 15) + ' Envoyer</button>',
      onMount(root) {
        const mode = root.querySelector('[name="targetMode"]');
        const rolesWrap = root.querySelector('#msgRolesWrap');
        const usersWrap = root.querySelector('#msgUsersWrap');
        const sync = () => { rolesWrap.style.display = mode.value === 'roles' ? '' : 'none'; usersWrap.style.display = mode.value === 'users' ? '' : 'none'; };
        mode.addEventListener('change', sync); sync();
      }
    });
  });

  App.act("saveMessage", function () {
    const user = Store.currentUser();
    if (!can(user, "messages.send")) return UI.toast("Action non autorisée.", "error");
    const form = document.getElementById("messageForm");
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    if (!data.subject || !data.body) return UI.toast("Sujet et message sont obligatoires.", "error");
    let toIds = [];
    if (data.targetMode === "all") {
      if (!can(user, "messages.broadcast")) return UI.toast("Vous n'avez pas le droit d'envoyer à tout le monde.", "error");
      toIds = Store.users().filter((u) => u.active !== false && u.id !== user.id).map((u) => u.id);
    } else if (data.targetMode === "roles") {
      if (!can(user, "messages.broadcast")) return UI.toast("Vous n'avez pas le droit d'envoyer à un groupe.", "error");
      const roles = fd.getAll("roles[]");
      if (!roles.length) return UI.toast("Sélectionnez au moins un rôle.", "error");
      toIds = Store.users().filter((u) => u.active !== false && u.id !== user.id && roles.includes(u.role)).map((u) => u.id);
    } else {
      toIds = fd.getAll("users[]");
    }
    if (!toIds.length) return UI.toast("Choisissez au moins un destinataire.", "error");
    Store.addMessage({ fromId: user.id, toIds, subject: data.subject.trim(), body: data.body.trim() });
    UI.closeModal(); UI.toast("Message envoyé à " + toIds.length + " destinataire(s)."); App.refresh();
  });

  App.act("openMessage", function (el) {
    const m = Store.messages().find((x) => x.id === el.dataset.id);
    if (!m) return;
    const user = Store.currentUser();
    Store.markMessageRead(m.id, user.id);
    UI.modal({
      title: m.subject,
      sub: "De " + Store.userName(m.fromId) + " · " + Fmt.dateTime(m.date),
      wide: true,
      body: '<div class="small muted mb-16">À : ' + Fmt.esc((m.toIds||[]).map((id) => Store.userName(id)).join(", ")) + '</div><div class="announce-body" style="border-top:0;padding-top:0;margin-top:0">' + Fmt.esc(m.body).replace(/\n/g, "<br>") + '</div>',
      footer: (can(user, "messages.send") ? '<button class="btn btn-outline" type="button" data-act="replyMessage" data-id="' + m.id + '">Répondre</button>' : '') + '<button class="btn btn-primary" type="button" data-act="closeModal">Fermer</button>'
    });
    setTimeout(App.refresh, 0);
  });

  App.act("replyMessage", function (el) {
    const m = Store.messages().find((x) => x.id === el.dataset.id);
    UI.closeModal();
    setTimeout(() => {
      App.actions.openMessageForm({ dataset: { to: m ? m.fromId : "", subject: encodeURIComponent(m ? "Re: " + m.subject : "") } });
    }, 120);
  });

  App.act("markAllRead", function () {
    const user = Store.currentUser();
    Store.markAllMessagesRead(user.id);
    UI.toast("Messages marqués comme lus.");
    App.refresh();
  });

  App.act("openSiteEditor", function () {
    const user = Store.currentUser();
    if (!user || user.role !== "admin") return UI.toast("Action r\u00e9serv\u00e9e \u00e0 l'administrateur.", "error");
    const s = Store.school();
    const body = '<form id="siteEditorForm"><div class="form-grid">' +
      UI.field({ label: "Nom de l'\u00e9tablissement", name: "name", value: s.name, required: true }) +
      UI.field({ label: "Devise / slogan", name: "motto", value: s.motto || "" }) +
      UI.field({ label: "Adresse", name: "address", value: s.address || "" }) +
      UI.field({ label: "T\u00e9l\u00e9phone", name: "phone", value: s.phone || "" }) +
      UI.field({ label: "E-mail", name: "email", value: s.email || "", type:"email" }) +
      UI.field({ label: "Ville", name: "city", value: s.city || "" }) +
      UI.field({ label: "BP / Bo\u00eete postale", name: "bp", value: s.bp || "" }) +
      UI.field({ label: "Horaires", name: "hours", value: s.hours || "" }) +
      UI.field({ label: "Ann\u00e9e scolaire", name: "year", value: s.year || "" }) +
      UI.field({ label: "Message d'accueil (hero)", name: "heroText", value: s.heroText || "R\u00e9sultats scolaires, convocations, paiements, emplois du temps et communication avec l'administration : retrouvez l'essentiel de la vie du lyc\u00e9e dans un espace simple et s\u00e9curis\u00e9.", type:"textarea", rows:3, full:true }) +
      UI.field({ label: "Texte \u00e0 propos", name: "aboutText", value: s.aboutText || "Fond\u00e9 en 1998, le Lyc\u00e9e Les Palmiers accompagne chaque \u00e9l\u00e8ve dans un parcours exigeant et bienveillant. Notre projet \u00e9ducatif allie discipline, ouverture culturelle et suivi personnalis\u00e9.", type:"textarea", rows:3, full:true }) +
      '</div></form>';
    UI.modal({ title: "Modifier la page d'accueil", sub: "Modifiez les textes et informations affich\u00e9s sur le site.", wide:true, body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" id="saveSiteEditorBtn">' + Icon("check",15) + ' Enregistrer</button>',
      onMount(root) {
        root.querySelector('#saveSiteEditorBtn').addEventListener('click', function(){
          const form = document.getElementById('siteEditorForm');
          const data = Object.fromEntries(new FormData(form).entries());
          const db = JSON.parse(localStorage.getItem('lp_db_v1')||'{}');
          db.school = Object.assign({}, db.school || {}, data);
          db.audit = db.audit || [];
          db.audit.unshift({ id:'audit_'+Math.random().toString(36).slice(2,9), at:new Date().toISOString(), actorId:user.id, action:'site.update', details:"Mise \u00e0 jour des textes/infos de la page d'accueil." });
          localStorage.setItem('lp_db_v1', JSON.stringify(db));
          UI.closeModal();
          UI.toast('Informations de la page mises \u00e0 jour.');
          location.hash = '#/';
          window.location.reload();
        });
      }
    });
  });

  App.act("exportData", function (el) {
    const kind = el.dataset.kind || "students";
    const db = Store.load ? (JSON.parse(localStorage.getItem("lp_db_v1")||"{}")) : {};
    let rows = [];
    if (kind === "students") {
      rows = [["Matricule","Nom","Pr\u00e9nom","Sexe","Date naissance","Classe","Statut","Email","T\u00e9l\u00e9phone","Adresse"]];
      (db.students||[]).forEach((s) => rows.push([s.matricule,s.lastName,s.firstName,s.sex,s.birthDate, (Store.classById(s.classId)||{}).name||"", s.status||"", s.email||"", s.phone||"", s.address||""]));
    } else if (kind === "users") {
      rows = [["Nom","Email","R\u00f4le","T\u00e9l\u00e9phone","Actif"]];
      (db.users||[]).forEach((u) => rows.push([u.name,u.email,Store.roleLabel(u.role),u.phone||"", u.active===false?"Non":"Oui"]));
    } else if (kind === "payments") {
      rows = [["Re\u00e7u","Date","\u00c9l\u00e8ve","Classe","Motif","Montant","Mode","Statut"]];
      (db.payments||[]).forEach((p) => { const st=Store.student(p.studentId); rows.push([p.receipt,p.date, st?Store.studentName(st):"", st?Store.className(st.classId):"", p.reason, p.amount, p.method, p.status]); });
    }
    const csv = rows.map((r) => r.map((v) => '"' + String(v ?? "").replace(/"/g,'""') + '"').join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "export_" + kind + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    UI.toast("Export " + kind + " t\u00e9l\u00e9charg\u00e9.");
  });

  App.act("openConvocationForm", function () {
    const user = Store.currentUser();
    if (!can(user, "convocations.create")) return UI.toast("Action non autorisée.", "error");
    const users = Store.users().filter((u) => u.active !== false && u.id !== user.id);
    const roles = Object.keys(Store.ROLES);
    const students = Store.students();
    const body = '<form id="convForm"><div class="form-grid">' +
      UI.field({ label: "Motif", name: "motif", required: true, placeholder: "Ex : Résultats scolaires" }) +
      UI.field({ label: "Date", name: "date", type: "date", value: Fmt.todayISO(), required: true }) +
      UI.field({ label: "Heure", name: "time", type: "time", value: "09:00" }) +
      UI.field({ label: "Lieu", name: "place", value: "Bureau de la direction", placeholder: "Lieu du rendez-vous" }) +
      UI.field({ label: "Cible", name: "targetType", type: "select", options: [{value:"users",label:"Utilisateurs sélectionnés"},{value:"roles",label:"Rôle / groupe"}] }) +
      UI.field({ label: "Élève concerné (facultatif)", name: "studentId", type: "select", options: [{value:"",label:"— Aucun —"}].concat(students.map((s)=>({value:s.id,label:Store.studentName(s)+" ("+Store.className(s.classId)+")"}))) }) +
      '</div>' +
      '<div class="field" id="convRolesWrap" style="display:none"><label class="label">Rôles / groupes</label><div class="role-select-list">' + roles.map((r) => '<label><input type="checkbox" name="roles[]" value="' + r + '"><span>' + Store.ROLES[r] + '</span></label>').join("") + '</div></div>' +
      '<div class="field" id="convUsersWrap"><label class="label">Destinataires</label><div class="recipient-box">' + users.map((u) => '<label class="recipient-row"><input type="checkbox" name="users[]" value="' + u.id + '"><span class="avatar avatar-sm av-' + tone(u.name) + '">' + Fmt.initials(u.name) + '</span><div class="meta"><strong>' + Fmt.esc(u.name) + '</strong><span>' + Fmt.esc(Store.roleLabel(u.role)) + '</span></div></label>').join("") + '</div></div>' +
      UI.field({ label: "Message", name: "message", type: "textarea", rows: 4, placeholder: "Précisions complémentaires..." }) +
      '</form>';
    UI.modal({ title: "Nouvelle convocation", sub: "Envoyez une convocation avec un motif à une personne ou un groupe.", wide: true, body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveConvocation">Envoyer la convocation</button>',
      onMount(root) {
        const mode = root.querySelector('[name="targetType"]');
        const rolesWrap = root.querySelector('#convRolesWrap');
        const usersWrap = root.querySelector('#convUsersWrap');
        const sync = () => { rolesWrap.style.display = mode.value === 'roles' ? '' : 'none'; usersWrap.style.display = mode.value === 'users' ? '' : 'none'; };
        mode.addEventListener('change', sync); sync();
      }
    });
  });

  App.act("saveConvocation", function () {
    const user = Store.currentUser();
    if (!can(user, "convocations.create")) return UI.toast("Action non autorisée.", "error");
    const form = document.getElementById("convForm");
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    if (!data.motif || !data.date) return UI.toast("Motif et date sont obligatoires.", "error");
    const payload = { ...data, roles: fd.getAll("roles[]"), userIds: fd.getAll("users[]") };
    if (payload.targetType === "roles" && !payload.roles.length) return UI.toast("Sélectionnez au moins un rôle.", "error");
    if (payload.targetType === "users" && !payload.userIds.length) return UI.toast("Sélectionnez au moins un destinataire.", "error");
    Store.addConvocation(payload, user.id);
    UI.closeModal(); UI.toast("Convocation envoyée."); App.refresh();
  });

  /* ========================= Profil enseignant (directeur) =============== */
  App.act("openTeacherProfile", function (el) {
    const t = Store.user(el.dataset.id);
    if (!t) return;
    const stats = Store.teacherStats(t);
    const pRows = Store.teacherProgressions(t.id);
    UI.modal({
      title: t.name,
      sub: Store.subjectName(t.subjectId) + " · " + t.email,
      wide: true,
      body: '<div class="profile-strip mb-16">' + UI.userAvatar(t,{size:"xl"}) + '<div class="meta"><h2 style="font-size:24px">' + Fmt.esc(t.name) + '</h2><div class="sub">' + Fmt.esc(t.title || "") + '</div><div class="flex gap-8 mt-8">' + UI.roleBadge(t.role) + UI.badge(stats.classes.length + ' classe(s)', 'blue') + '</div></div></div>' +
        '<div class="stat-grid" style="grid-template-columns:repeat(4,1fr)">' +
        UI.stat({label:"Élèves", value: stats.students.length, icon:"cap", tone:"blue"}) +
        UI.stat({label:"Heures du mois", value: stats.totalHours+"h", icon:"clock", tone:"accent"}) +
        UI.stat({label:"Montant estimé", value: Fmt.money(stats.amount), icon:"wallet", tone:"green"}) +
        UI.stat({label:"Progression", value: Math.round(stats.progressAvg)+"%", icon:"chart", tone:"primary"}) +
        '</div>' +
        '<div class="grid cols-2 mt-16"><div><h3 class="mb-8">Coordonnées</h3><dl class="kv-list">' +
        [['E-mail', t.email],['Téléphone', t.phone||'—'],['Bureau', t.office||'—'],['Taux horaire', Fmt.money(t.rate)],['Classes', (t.classes||[]).map((id)=>Store.className(id)).join(', ')||'—']].map((f)=>'<div class="kv"><dt>'+f[0]+'</dt><dd>'+Fmt.esc(String(f[1]))+'</dd></div>').join('') +
        '</dl></div><div><h3 class="mb-8">Progressions</h3>' + (pRows.length ? pRows.map((p)=>'<div class="subject-progress"><span class="name">'+Fmt.esc(Store.className(p.classId))+'</span>' + UI.progress(p.planned?(p.done/p.planned)*100:0,'green',true) + '<span class="pct">'+Math.round(p.planned?(p.done/p.planned)*100:0)+'%</span></div>').join('') : '<p class="small muted">Aucune progression.</p>') + '</div></div>' +
        '<div class="mt-16"><h3 class="mb-8">Biographie</h3><p class="small muted">' + Fmt.esc(t.bio || "—") + '</p></div>',
      footer: '<button class="btn btn-primary" type="button" data-act="closeModal">Fermer</button>'
    });
  });

})();
