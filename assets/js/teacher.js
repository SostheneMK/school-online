/* Vues enseignant : classes, notes, emploi du temps, progressions, heures. */
(function () {
  "use strict";

  const V = window.Views;
  const W = window.Widgets;
  const tone = (n) => window.Widgets.toneForName(n);

  function guardPerm(user, perm, title) {
    if (!Store.can(user, perm)) {
      return UI.pageHead(title || "Accès restreint") + UI.empty("lock", "Accès non autorisé", "Cette fonctionnalité n'est pas disponible pour votre profil.", '<a class="btn btn-outline" href="#/app">Retour</a>');
    }
    return null;
  }

  /* -------------------------------- Classes -------------------------------- */
  V.classes = function (user) {
    const g = guardPerm(user, "students.view", "Mes classes"); if (g) return g;
    const classes = user.role === "teacher" ? Store.teacherClasses(user) : Store.classes();
    const selected = App.state.classId && classes.some((c) => c.id === App.state.classId) ? App.state.classId : (classes[0] ? classes[0].id : null);
    const klass = selected ? Store.klass(selected) : null;
    const students = klass ? Store.classStudents(klass.id) : [];
    return (
      UI.pageHead(user.role === "teacher" ? "Mes classes" : "Classes", "Consultez les élèves et le suivi de chaque classe.",
        classes.length > 1 ? '<select class="input" style="width:auto;min-width:180px" data-act="pickClass">' + classes.map((c) => '<option value="' + c.id + '"' + (c.id === selected ? " selected" : "") + ">" + Fmt.esc(c.name) + "</option>").join("") + "</select>" : "") +
      (klass ? '<div class="stat-grid">' +
        UI.stat({ label: "Classe", value: Fmt.esc(klass.name), sub: Fmt.esc(klass.room), icon: "users", tone: "primary" }) +
        UI.stat({ label: "Effectif", value: students.length, sub: "élèves inscrits", icon: "cap", tone: "blue" }) +
        UI.stat({ label: "Moyenne de classe", value: (function(){ const a = Store.classAverage(klass.id, Store.school().term); return a !== null ? Fmt.eight(a) + '<small> /20</small>' : "—"; })(), sub: Store.school().term, icon: "award", tone: "green" }) +
        UI.stat({ label: "Recouvrement", value: Math.round(Store.classFinancials(klass.id).rate) + "%", sub: "Frais réglés", icon: "wallet", tone: "accent" }) +
      "</div>" : "") +
      (klass ? '<div class="card table-card mt-24">' + UI.cardHead("Élèves — " + Fmt.esc(klass.name), '<span class="small muted">Prof. principal : ' + Fmt.esc(Store.userName(klass.titulaireId)) + "</span>") +
        UI.table(["Élève", "Matricule", "Statut", "Moyenne", "Solde", "Actions"], students.map((st) => {
          const b = Store.bulletin(st.id, Store.school().term);
          const fin = Store.studentFinancials(st);
          return "<tr><td>" + W.studentCell(st, Store.parentName(st)) + "</td>" +
            '<td class="small muted">' + Fmt.esc(st.matricule) + "</td>" +
            "<td>" + UI.statusBadge(st.status) + "</td>" +
            '<td class="num">' + (b.average !== null ? '<span class="avg-badge ' + W.avgClass(b.average) + '">' + Fmt.eight(b.average) + "</span>" : "—") + "</td>" +
            '<td class="num">' + (fin.balance > 0 ? '<span style="color:var(--red);font-weight:600">' + Fmt.money(fin.balance) + "</span>" : '<span style="color:var(--green)">Réglé</span>') + "</td>" +
            '<td class="actions"><a class="btn btn-sm btn-soft" href="#/app/bulletin/' + st.id + '">Bulletin</a> <a class="btn btn-sm btn-ghost" href="#/app/child/' + st.id + '">Dossier</a></td></tr>';
        }), { empty: "Aucun élève dans cette classe." }) + "</div>" : UI.empty("users", "Aucune classe", "Aucune classe n'est affectée à votre compte pour le moment."))
    );
  };

  App.act("pickClass", function (el) {
    App.state.classId = el.value;
    App.refresh();
  });

  /* -------------------------------- Notes --------------------------------- */
  V.notes = function (user) {
    if (!Store.can(user, "notes.edit") && !Store.can(user, "notes.view")) {
      return UI.pageHead("Notes & évaluations") + UI.empty("lock", "Accès non autorisé", "Vous ne pouvez pas accéder à cette section.");
    }
    const isEditor = Store.can(user, "notes.edit");
    const classes = user.role === "teacher" ? Store.teacherClasses(user) : Store.classes();
    const classId = App.state.notesClass && classes.some((c) => c.id === App.state.notesClass) ? App.state.notesClass : (classes[0] ? classes[0].id : null);
    const subjectOptions = user.role === "teacher"
      ? [Store.subject(user.subjectId)].filter(Boolean)
      : (classId ? (Store.klassSubjects ? Store.klassSubjects(classId) : (Store.subjects().filter((s) => (window.SEED_DB && window.SEED_DB.classSubjects[classId] || []).includes(s.id)))) : Store.subjects());
    // Fallback: derive class subjects from data
    const classSubIds = classId ? (function(){ const db = JSON.parse(localStorage.getItem("lp_db_v1")||"{}"); return (db.classSubjects||{})[classId] || []; })() : [];
    const subs = user.role === "teacher" ? [Store.subject(user.subjectId)].filter(Boolean) : Store.subjects().filter((s) => classSubIds.includes(s.id));
    const subjectId = App.state.notesSubject && subs.some((s) => s.id === App.state.notesSubject) ? App.state.notesSubject : (subs[0] ? subs[0].id : null);
    const term = App.state.notesTerm || Store.school().term;
    const type = App.state.notesType || "Devoir";
    const students = classId ? Store.classStudents(classId) : [];
    const rows = students.map((st) => {
      const g = Store.grades().find((x) => x.studentId === st.id && x.classId === classId && x.subjectId === subjectId && x.term === term && x.type === type);
      return { st, g };
    });

    const toolbar =
      '<div class="card mb-16"><div class="inline-form">' +
      '<div class="field"><label class="label">Classe</label><select class="input" data-act="notesPick" data-key="notesClass">' + classes.map((c) => '<option value="' + c.id + '"' + (c.id === classId ? " selected" : "") + ">" + Fmt.esc(c.name) + "</option>").join("") + "</select></div>" +
      '<div class="field"><label class="label">Matière</label><select class="input" data-act="notesPick" data-key="notesSubject"' + (user.role === "teacher" ? " disabled" : "") + ">" + subs.map((s) => '<option value="' + s.id + '"' + (s.id === subjectId ? " selected" : "") + ">" + Fmt.esc(s.name) + "</option>").join("") + "</select></div>" +
      '<div class="field"><label class="label">Période</label><select class="input" data-act="notesPick" data-key="notesTerm">' + Store.school().terms.map((t) => '<option value="' + Fmt.esc(t) + '"' + (t === term ? " selected" : "") + ">" + Fmt.esc(t) + "</option>").join("") + "</select></div>" +
      '<div class="field"><label class="label">Évaluation</label><select class="input" data-act="notesPick" data-key="notesType">' + ["Devoir", "Composition"].map((t) => '<option value="' + t + '"' + (t === type ? " selected" : "") + ">" + t + "</option>").join("") + "</select></div>" +
      "</div></div>";

    return (
      UI.pageHead("Notes & évaluations", isEditor ? "Saisissez les notes de vos élèves. Les moyennes et bulletins sont mis à jour automatiquement." : "Consultez les notes saisies par matière et par classe.") +
      toolbar +
      '<div class="card table-card">' + UI.cardHead((subjectId ? Store.subjectName(subjectId) : "Matière") + " — " + (classId ? Store.className(classId) : ""), '<span class="badge badge-neutral">' + Fmt.esc(type) + " · " + Fmt.esc(term) + "</span>") +
      UI.table(["Élève", "Note / 20", "Coef.", "Date", "Statut"], rows.map((r) =>
        "<tr><td>" + W.studentCell(r.st, r.st.matricule) + "</td>" +
        "<td>" + (isEditor
          ? '<input class="input grade-input" type="number" min="0" max="20" step="0.25" value="' + (r.g ? r.g.score : "") + '" data-grade-student="' + r.st.id + '" placeholder="—">'
          : '<span class="avg-badge ' + W.avgClass(r.g ? r.g.score : null) + '">' + (r.g ? Fmt.eight(r.g.score) : "—") + "</span>") + "</td>" +
        "<td>" + (isEditor
          ? '<input class="input grade-input" style="width:58px" type="number" min="1" max="4" step="1" value="' + (r.g ? r.g.coef : (type === "Composition" ? 2 : 1)) + '" data-grade-coef="' + r.st.id + '">'
          : (r.g ? r.g.coef : "—")) + "</td>" +
        '<td class="small muted">' + (r.g ? Fmt.date(r.g.date) : "—") + "</td>" +
        "<td>" + (r.g ? UI.badge("Saisi", "green") : UI.badge("En attente", "accent")) + "</td></tr>"
      ), { empty: "Aucun élève à afficher." }) +
      (isEditor ? '<div style="padding:14px 20px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">' +
        '<span class="tiny muted">Les notes sont enregistrées localement dans la démonstration.</span>' +
        '<button class="btn btn-primary" type="button" data-act="saveNotes" data-class="' + (classId || "") + '" data-subject="' + (subjectId || "") + '" data-term="' + Fmt.esc(term) + '" data-type="' + Fmt.esc(type) + '">' + Icon("check", 16) + " Enregistrer les notes</button></div>" : "") +
      "</div>"
    );
  };

  App.act("notesPick", function (el) {
    App.state[el.dataset.key] = el.value;
    // Reset subject when class changes
    if (el.dataset.key === "notesClass") App.state.notesSubject = null;
    App.refresh();
  });

  App.act("saveNotes", function (el) {
    const user = Store.currentUser();
    if (!Store.can(user, "notes.edit")) return UI.toast("Vous n'êtes pas autorisé à saisir des notes.", "error");
    const classId = el.dataset.class;
    const subjectId = el.dataset.subject;
    const term = el.dataset.term;
    const type = el.dataset.type;
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    let count = 0;
    document.querySelectorAll("[data-grade-student]").forEach((input) => {
      const studentId = input.dataset.gradeStudent;
      const raw = input.value;
      if (raw === "" || raw === null) return;
      const score = Math.max(0, Math.min(20, Number(raw)));
      const coefInput = document.querySelector('[data-grade-coef="' + studentId + '"]');
      const coef = coefInput ? Math.max(1, Number(coefInput.value) || 1) : (type === "Composition" ? 2 : 1);
      const existing = db.grades.find((g) => g.studentId === studentId && g.classId === classId && g.subjectId === subjectId && g.term === term && g.type === type);
      if (existing) {
        existing.score = score; existing.coef = coef; existing.date = Fmt.todayISO(); existing.teacherId = user.id;
      } else {
        db.grades.push({
          id: "g_" + Math.random().toString(36).slice(2, 9),
          studentId, classId, subjectId, teacherId: user.id, term, type, score, max: 20, coef, date: Fmt.todayISO(), comment: ""
        });
      }
      count++;
    });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.toast(count + " note(s) enregistrée(s).");
    window.location.reload();
  });

  /* ------------------------------ Emploi du temps -------------------------- */
  V.timetable = function (user) {
    if (!Store.can(user, "timetable.view")) return UI.pageHead("Emploi du temps") + UI.empty("lock", "Accès non autorisé", "Vous ne pouvez pas consulter les emplois du temps.");
    let classes = Store.classes();
    let title = "Emploi du temps";
    let sub = "Planning hebdomadaire des cours.";
    let mode = "class";
    let selectedId = null;

    if (user.role === "teacher") {
      const mine = Store.teacherClasses(user);
      if (App.state.ttMode === "class" && mine.length) {
        mode = "class";
        selectedId = App.state.ttClass || mine[0].id;
      } else {
        mode = "teacher";
        selectedId = user.id;
      }
      title = "Mon emploi du temps";
      sub = "Vos cours de la semaine et les créneaux par classe.";
    } else if (user.role === "student") {
      const st = Store.student(user.studentId);
      selectedId = st ? st.classId : null;
      sub = st ? "Votre planning hebdomadaire — " + Store.className(st.classId) + "." : sub;
    } else if (user.role === "parent") {
      const kids = Store.childrenOf(user.id);
      const kid = Store.student(App.state.ttChild) || kids[0];
      selectedId = kid ? kid.classId : null;
      sub = kid ? "Planning de " + Store.studentName(kid) + " — " + Store.className(kid.classId) + "." : "Associez un enfant pour voir son emploi du temps.";
      if (kids.length > 1) {
        var kidTabs = '<div class="tabs mb-16">' + kids.map((k) => '<button type="button" class="tab' + ((kid && k.id === kid.id) ? " active" : "") + '" data-act="pickTTChild" data-id="' + k.id + '">' + Fmt.esc(Fmt.firstName(k.firstName)) + "</button>").join("") + "</div>";
      }
    } else {
      selectedId = App.state.ttClass || (classes[0] ? classes[0].id : null);
      mode = "class";
      sub = "Consultez les emplois du temps par classe.";
    }

    const entries = mode === "teacher" ? Store.timetableForTeacher(user.id) : (selectedId ? Store.timetableForClass(selectedId) : []);
    const showClassPicker = ["director", "studies", "admin", "secretary", "staff"].includes(user.role);
    const showTeacherToggle = user.role === "teacher";

    const days = [0,1,2,3,4];
    const grid = '<div class="week-grid">' + days.map((day) => {
      const dayEntries = entries.filter((e) => e.day === day).sort((a,b) => a.start.localeCompare(b.start));
      return '<div class="day-col"><div class="day-head"><strong>' + Fmt.dayName(day) + "</strong><span>" + dayEntries.length + " cours</span></div>" +
        (dayEntries.length ? dayEntries.map((e) => {
          const subj = Store.subject(e.subjectId);
          return '<div class="tt-event" style="border-left-color:' + (subj ? subj.color : "var(--primary)") + '">' +
            '<div class="tt-time">' + e.start + " – " + e.end + "</div>" +
            '<div class="tt-subject">' + Fmt.esc(subj ? subj.name : "Cours") + "</div>" +
            '<div class="tt-meta">' + (mode === "teacher" ? Fmt.esc(Store.className(e.classId)) : Fmt.esc(Store.userName(e.teacherId))) + " · " + Fmt.esc(e.room) + "</div></div>";
        }).join("") : '<div class="tt-empty">Aucun cours</div>') +
        "</div>";
    }).join("") + "</div>";

    return (
      UI.pageHead(title, sub,
        (showClassPicker ? '<select class="input" style="width:auto;min-width:190px" data-act="pickTTClass">' + classes.map((c) => '<option value="' + c.id + '"' + (c.id === selectedId ? " selected" : "") + ">" + Fmt.esc(c.name) + "</option>").join("") + "</select>" : "") +
        (showTeacherToggle ? '<div class="tabs" style="margin:0"><button type="button" class="tab' + (mode === "teacher" ? " active" : "") + '" data-act="pickTTMode" data-mode="teacher">Mon planning</button><button type="button" class="tab' + (mode === "class" ? " active" : "") + '" data-act="pickTTMode" data-mode="class">Par classe</button></div>' : "")
      ) +
      (typeof kidTabs !== "undefined" ? kidTabs : "") +
      (showTeacherToggle && mode === "class" ? '<div class="filter-row mb-16"><select class="input" style="width:auto;min-width:190px" data-act="pickTTClass">' + Store.teacherClasses(user).map((c) => '<option value="' + c.id + '"' + (c.id === selectedId ? " selected" : "") + ">" + Fmt.esc(c.name) + "</option>").join("") + "</select></div>" : "") +
      '<div class="card">' + UI.cardHead("Semaine type", '<span class="small muted">' + (mode === "teacher" ? "Vue personnelle" : (selectedId ? Store.className(selectedId) : "")) + "</span>") + grid + "</div>" +
      '<div class="alert alert-info mt-16">' + Icon("info", 17) + "<div>L'emploi du temps affiché est le planning hebdomadaire de référence. Les modifications exceptionnelles sont communiquées par annonce.</div></div>"
    );
  };

  App.act("pickTTClass", function (el) { App.state.ttClass = el.value; App.refresh(); });
  App.act("pickTTChild", function (el) { App.state.ttChild = el.dataset.id; App.refresh(); });
  App.act("pickTTMode", function (el) { App.state.ttMode = el.dataset.mode; if (el.dataset.mode === "class") { const u = Store.currentUser(); const mine = Store.teacherClasses(u); App.state.ttClass = App.state.ttClass || (mine[0] ? mine[0].id : null); } App.refresh(); });

  /* ------------------------------ Progressions ----------------------------- */
  V.progressions = function (user) {
    const g = guardPerm(user, "progressions.manage", "Progressions"); if (g) return g;
    const list = Store.teacherProgressions(user.id);
    const avg = list.length ? Math.round(list.reduce((s, p) => s + (p.planned ? (p.done / p.planned) * 100 : 0), 0) / list.length) : 0;
    return (
      UI.pageHead("Progressions pédagogiques", "Suivez l'avancement du programme dans vos classes.",
        '<button class="btn btn-primary btn-sm" type="button" data-act="openProgressForm">' + Icon("plus", 16) + " Mettre à jour</button>") +
      '<div class="stat-grid">' +
      UI.stat({ label: "Classes suivies", value: list.length, sub: Store.subjectName(user.subjectId), icon: "book", tone: "primary" }) +
      UI.stat({ label: "Avancement moyen", value: avg + "%", sub: "Toutes classes confondues", icon: "chart", tone: "green" }) +
      UI.stat({ label: "Heures effectuées", value: list.reduce((s, p) => s + Number(p.done || 0), 0) + "h", sub: "Sur " + list.reduce((s, p) => s + Number(p.planned || 0), 0) + "h prévues", icon: "clock", tone: "blue" }) +
      UI.stat({ label: "Validées", value: list.filter((p) => p.validated).length + "/" + list.length, sub: "Par la direction des études", icon: "checkCircle", tone: "accent" }) +
      "</div>" +
      '<div class="grid cols-2 mt-24">' + list.map((p) => {
        const pct = p.planned ? Math.round((p.done / p.planned) * 100) : 0;
        return '<section class="card"><div class="flex-between mb-8"><div><div class="eyebrow">' + Fmt.esc(p.klass ? p.klass.name : "Classe") + '</div><h2 style="font-family:var(--serif);font-size:22px">' + Fmt.esc(p.subject ? p.subject.name : "") + '</h2></div>' + (p.validated ? UI.badge("Validée", "green") : UI.badge("En suivi", "accent")) + "</div>" +
          '<div class="progress-meta"><span>' + p.done + "h réalisées / " + p.planned + "h prévues</span><strong>" + pct + "%</strong></div>" +
          UI.progress(pct, pct >= 70 ? "green" : pct >= 40 ? "accent" : "red") +
          '<div class="chapter-list mt-16">' + (p.chapters || []).map((ch, idx) =>
            '<div class="chapter ' + ch.status + '"><span class="dot"></span><span class="grow">' + Fmt.esc(ch.title) + '</span><span class="st">' + (ch.status === "done" ? "Terminé" : ch.status === "progress" ? "En cours" : "À venir") + '</span>' +
            '<button type="button" title="Changer le statut" data-act="cycleChapter" data-prog="' + p.id + '" data-index="' + idx + '">' + Icon("refresh", 14) + "</button></div>"
          ).join("") + "</div>" +
          '<div class="flex-between mt-16"><span class="tiny muted">Mis à jour le ' + Fmt.date(p.updatedAt) + '</span>' +
          '<button class="btn btn-sm btn-soft" type="button" data-act="openProgressForm" data-id="' + p.id + '">' + Icon("edit", 14) + " Modifier</button></div></section>";
      }).join("") + "</div>" +
      (!list.length ? UI.empty("chart", "Aucune progression", "Vos progressions apparaîtront ici lorsque des classes vous seront affectées.") : "")
    );
  };

  function saveProgressionPatch(id, patch) {
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    const p = db.progressions.find((x) => x.id === id);
    if (!p) return;
    Object.assign(p, patch, { updatedAt: Fmt.todayISO() });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
  }

  App.act("cycleChapter", function (el) {
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    const p = db.progressions.find((x) => x.id === el.dataset.prog);
    if (!p) return;
    const idx = Number(el.dataset.index);
    const order = ["pending", "progress", "done"];
    const ch = p.chapters[idx];
    if (!ch) return;
    ch.status = order[(order.indexOf(ch.status) + 1) % order.length];
    p.updatedAt = Fmt.todayISO();
    const doneCount = p.chapters.filter((c) => c.status === "done").length;
    const progCount = p.chapters.filter((c) => c.status === "progress").length;
    p.done = Math.min(p.planned, Math.round((doneCount + progCount * 0.5) / p.chapters.length * p.planned));
    db.audit.unshift({ id: "audit_" + Math.random().toString(36).slice(2, 9), at: new Date().toISOString(), actorId: Store.currentUser().id, action: "progression.update", details: "Progression mise à jour pour " + Store.className(p.classId) + "." });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.toast("Progression mise à jour.");
    window.location.reload();
  });

  App.act("openProgressForm", function (el) {
    const user = Store.currentUser();
    const id = el.dataset.id;
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    const p = id ? db.progressions.find((x) => x.id === id) : null;
    const classes = Store.teacherClasses(user);
    const body =
      '<form id="progressForm">' +
      (p ? '' : UI.field({ label: "Classe", name: "classId", type: "select", options: classes.map((c) => ({ value: c.id, label: c.name })), required: true })) +
      UI.field({ label: "Heures prévues", name: "planned", type: "number", value: p ? p.planned : 60, attrs: 'min="1"', required: true }) +
      UI.field({ label: "Heures réalisées", name: "done", type: "number", value: p ? p.done : 0, attrs: 'min="0"', required: true }) +
      UI.field({ label: "Note / observation", name: "note", type: "textarea", value: p ? p.note : "", placeholder: "Point sur l'avancement, difficultés, besoins..." }) +
      "</form>";
    UI.modal({
      title: p ? "Mettre à jour la progression" : "Nouvelle progression",
      sub: p ? (Store.className(p.classId) + " · " + Store.subjectName(p.subjectId)) : "Renseignez l'avancement du programme.",
      body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveProgression" data-id="' + (id || "") + '">Enregistrer</button>',
    });
  });

  App.act("saveProgression", function (el) {
    const user = Store.currentUser();
    const form = document.getElementById("progressForm");
    const data = Object.fromEntries(new FormData(form).entries());
    const planned = Math.max(1, Number(data.planned) || 1);
    const done = Math.max(0, Math.min(planned, Number(data.done) || 0));
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    if (el.dataset.id) {
      const p = db.progressions.find((x) => x.id === el.dataset.id);
      if (!p) return;
      p.planned = planned; p.done = done; p.note = data.note || ""; p.updatedAt = Fmt.todayISO();
      // sync chapters roughly
      const ratio = done / planned;
      p.chapters.forEach((ch, i) => { const t = (i + 1) / p.chapters.length; ch.status = ratio >= t ? "done" : ratio >= t - (1 / p.chapters.length) ? "progress" : "pending"; });
    } else {
      if (!data.classId) return UI.toast("Choisissez une classe.", "error");
      const exists = db.progressions.find((p) => p.teacherId === user.id && p.classId === data.classId && p.subjectId === user.subjectId);
      if (exists) { UI.toast("Une progression existe déjà pour cette classe.", "error"); return; }
      db.progressions.push({
        id: "prog_" + Math.random().toString(36).slice(2, 9), teacherId: user.id, classId: data.classId, subjectId: user.subjectId,
        term: Store.school().term, planned, done,
        chapters: ["Séquence 1 · Fondamentaux","Séquence 2 · Approfondissement","Séquence 3 · Applications","Séquence 4 · Évaluations"].map((title, i) => {
          const t = (i + 1) / 4; const ratio = done / planned; return { title, status: ratio >= t ? "done" : ratio >= t - 0.25 ? "progress" : "pending" };
        }),
        validated: false, note: data.note || "", updatedAt: Fmt.todayISO()
      });
    }
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.closeModal();
    UI.toast("Progression enregistrée.");
    window.location.reload();
  });

  /* -------------------------------- Heures --------------------------------- */
  V.hours = function (user) {
    const g = guardPerm(user, "hours.declare", "Heures & émoluments"); if (g) return g;
    const month = App.state.hoursMonth || Fmt.monthKey(new Date());
    const list = Store.teacherHours(user.id, month);
    const total = list.reduce((s, h) => s + Number(h.hours || 0), 0);
    const amount = total * (Number(user.rate) || 0);
    const allMonths = Util.unique(Store.hours().filter((h) => h.teacherId === user.id).map((h) => String(h.date).slice(0, 7))).sort().reverse();
    if (!allMonths.includes(month)) allMonths.unshift(month);
    return (
      UI.pageHead("Heures & émoluments", "Déclarez vos heures effectuées et suivez votre rémunération mensuelle.",
        '<button class="btn btn-primary btn-sm" type="button" data-act="openHourForm">' + Icon("plus", 16) + " Déclarer des heures</button>") +
      '<div class="filter-row mb-16"><label class="label" style="margin:0">Mois :</label><select class="input" style="width:auto;min-width:180px" data-act="pickHoursMonth">' +
      allMonths.slice(0, 12).map((m) => '<option value="' + m + '"' + (m === month ? " selected" : "") + ">" + Fmt.monthLabel(m) + "</option>").join("") +
      "</select></div>" +
      '<div class="stat-grid">' +
      UI.stat({ label: "Heures du mois", value: total + "h", sub: Fmt.monthLabel(month), icon: "clock", tone: "primary" }) +
      UI.stat({ label: "Taux horaire", value: Fmt.money(user.rate), sub: "Selon profil enseignant", icon: "wallet", tone: "blue" }) +
      UI.stat({ label: "Montant estimé", value: Fmt.money(amount), sub: "Avant validation comptable", icon: "receipt", tone: "green" }) +
      UI.stat({ label: "Entrées", value: list.length, sub: list.filter((h) => h.validated).length + " validée(s)", icon: "checkCircle", tone: "accent" }) +
      "</div>" +
      '<div class="card table-card mt-24">' + UI.cardHead("Déclarations — " + Fmt.monthLabel(month)) +
      UI.table(["Date", "Classe", "Type", "Heures", "Montant", "Statut"], list.map((h) =>
        "<tr><td>" + Fmt.date(h.date) + "</td><td>" + Fmt.esc(Store.className(h.classId)) + "</td><td>" + Fmt.esc(h.type || "Cours") + "</td>" +
        '<td class="num">' + h.hours + " h</td><td class=\"num\">" + Fmt.money((Number(h.hours) || 0) * (Number(user.rate) || 0)) + "</td>" +
        "<td>" + (h.validated ? UI.badge("Validé", "green") : UI.badge("Déclaré", "blue")) + "</td></tr>"
      ), { empty: "Aucune heure déclarée pour ce mois." }) +
      '<div style="padding:14px 20px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
      "<span class=\"small muted\">Total du mois</span><strong>" + total + " h · " + Fmt.money(amount) + "</strong></div></div>" +
      '<div class="alert alert-info mt-16">' + Icon("info", 17) + "<div>L'énumération mensuelle sert de base au suivi des heures faites au lycée. Le montant affiché est une estimation selon votre taux horaire.</div></div>"
    );
  };

  App.act("pickHoursMonth", function (el) { App.state.hoursMonth = el.value; App.refresh(); });

  App.act("openHourForm", function () {
    const user = Store.currentUser();
    const classes = Store.teacherClasses(user);
    const body = '<form id="hourForm">' +
      '<div class="form-grid">' +
      UI.field({ label: "Date", name: "date", type: "date", value: Fmt.todayISO(), required: true }) +
      UI.field({ label: "Nombre d'heures", name: "hours", type: "number", value: 2, attrs: 'min="1" max="12" step="1"', required: true }) +
      UI.field({ label: "Classe", name: "classId", type: "select", options: classes.map((c) => ({ value: c.id, label: c.name })), required: true }) +
      UI.field({ label: "Type", name: "type", type: "select", options: ["Cours", "Heures supplémentaires", "Travaux dirigés", "Évaluation"], value: "Cours" }) +
      '</div>' +
      UI.field({ label: "Observation (facultatif)", name: "note", placeholder: "Ex : chapitre terminé, séance de rattrapage..." }) +
      "</form>";
    UI.modal({
      title: "Déclarer des heures",
      sub: "Enregistrez une séance effectuée pour le suivi mensuel.",
      body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveHour">Enregistrer</button>',
    });
  });

  App.act("saveHour", function () {
    const user = Store.currentUser();
    const form = document.getElementById("hourForm");
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.date || !data.hours || !data.classId) return UI.toast("Veuillez compléter les champs obligatoires.", "error");
    const db = JSON.parse(localStorage.getItem("lp_db_v1"));
    db.hours.push({
      id: "h_" + Math.random().toString(36).slice(2, 9),
      teacherId: user.id, date: data.date, hours: Number(data.hours), classId: data.classId,
      subjectId: user.subjectId, type: data.type || "Cours", validated: false, note: data.note || ""
    });
    localStorage.setItem("lp_db_v1", JSON.stringify(db));
    UI.closeModal();
    UI.toast("Heures enregistrées.");
    window.location.reload();
  });

})();
