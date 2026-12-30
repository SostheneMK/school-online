/* Couche de données : persistance locale, authentification, permissions et calculs métier. */
(function () {
  "use strict";

  const DB_KEY = "lp_db_v1";
  const SESSION_KEY = "lp_session_v1";

  const ROLES = {
    admin: "Administrateur",
    director: "Directeur",
    studies: "Directeur des études",
    secretary: "Secrétariat",
    teacher: "Enseignant",
    parent: "Parent d'élève",
    student: "Élève",
    staff: "Personnel administratif",
  };

  const FEATURES = [
    { key: "notes.view", label: "Consulter les notes et bulletins", group: "Pédagogie" },
    { key: "notes.edit", label: "Saisir et modifier les notes", group: "Pédagogie" },
    { key: "hours.declare", label: "Déclarer ses heures mensuelles", group: "Pédagogie" },
    { key: "progressions.manage", label: "Gérer ses progressions", group: "Pédagogie" },
    { key: "progressions.view", label: "Consulter les progressions", group: "Pédagogie" },
    { key: "progressions.validate", label: "Valider les progressions", group: "Pédagogie" },
    { key: "timetable.view", label: "Consulter les emplois du temps", group: "Pédagogie" },
    { key: "timetable.manage", label: "Gérer les emplois du temps", group: "Pédagogie" },
    { key: "students.view", label: "Consulter les profils élèves", group: "Profils" },
    { key: "students.manage", label: "Inscrire et modifier des élèves", group: "Profils" },
    { key: "teachers.view", label: "Consulter les profils enseignants", group: "Profils" },
    { key: "payments.view", label: "Consulter les paiements", group: "Finances" },
    { key: "payments.record", label: "Enregistrer des paiements", group: "Finances" },
    { key: "payments.cancel", label: "Annuler des paiements", group: "Finances" },
    { key: "fees.manage", label: "Gérer les frais de scolarité", group: "Finances" },
    { key: "finance.view", label: "Consulter les états financiers", group: "Finances" },
    { key: "announcements.view", label: "Consulter les annonces", group: "Communication" },
    { key: "announcements.publish", label: "Publier des annonces", group: "Communication" },
    { key: "messages.send", label: "Envoyer des messages", group: "Communication" },
    { key: "messages.broadcast", label: "Diffuser à des groupes", group: "Communication" },
    { key: "convocations.create", label: "Envoyer des convocations", group: "Communication" },
    { key: "users.manage", label: "Gérer les utilisateurs et droits", group: "Administration" },
    { key: "settings.manage", label: "Gérer les paramètres du lycée", group: "Administration" },
    { key: "audit.view", label: "Consulter le journal d'audit", group: "Administration" },
  ];

  const ROLE_PERMS = {
    admin: FEATURES.map((f) => f.key).filter((k) => !["payments.record", "payments.cancel", "fees.manage"].includes(k)),
    director: FEATURES.map((f) => f.key),
    studies: [
      "notes.view", "progressions.view", "progressions.validate", "timetable.view", "timetable.manage",
      "students.view", "teachers.view", "finance.view", "announcements.view", "announcements.publish",
      "messages.send", "messages.broadcast", "convocations.create",
    ],
    secretary: [
      "notes.view", "timetable.view", "students.view", "students.manage", "payments.view",
      "payments.record", "finance.view", "announcements.view", "messages.send",
      "messages.broadcast", "convocations.create",
    ],
    teacher: [
      "notes.view", "notes.edit", "hours.declare", "progressions.manage", "timetable.view",
      "students.view", "finance.view", "announcements.view", "messages.send",
    ],
    parent: ["notes.view", "timetable.view", "teachers.view", "payments.view", "announcements.view", "messages.send"],
    student: ["notes.view", "timetable.view", "announcements.view"],
    staff: ["students.view", "timetable.view", "announcements.view", "messages.send"],
  };

  const ADMIN_BLOCKED = ["payments.record", "payments.cancel", "fees.manage"];

  let db = null;

  function persist() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        db = JSON.parse(raw);
        if (db && db.users && db.students) {
          const migrateValue = (value) => {
            if (typeof value === "string") {
              return value
                .replace(/\+237\b/g, "+236")
                .replace(/\+236\s+6\s+(?=\d{2}\s+\d{2}\s+\d{2}\s+\d{2})/g, "+236 ")
                .replace(/Yaoundé|Yaounde/g, "Bangui")
                .replace(/Cameroun|Cameroon/g, "Centrafrique")
                .replace(/Bastos/g, "Centre-ville");
            }
            if (Array.isArray(value)) return value.map(migrateValue);
            if (value && typeof value === "object") {
              Object.keys(value).forEach((key) => { value[key] = migrateValue(value[key]); });
            }
            return value;
          };
          db = migrateValue(db);
          if (db.school) {
            db.school.city = "Bangui";
            db.school.country = "Centrafrique";
            if (db.school.address) db.school.address = db.school.address.replace(/Yaoundé|Yaounde/g, "Bangui").replace(/Bastos/g, "Centre-ville");
            if (!db.school.phone || db.school.phone.startsWith("+236 6 ")) db.school.phone = "+236 70 12 34 56";
          }
          persist();
          return;
        }
      }
    } catch (e) {
      console.warn("Réinitialisation des données locales", e);
    }
    db = Util.deepClone(window.SEED_DB);
    persist();
  }

  load();

  const S = {
    ROLES,
    FEATURES,
    ROLE_PERMS,
    ADMIN_BLOCKED,
    school() { return db.school; },
    save() { persist(); },
    reset() {
      localStorage.removeItem(DB_KEY);
      db = Util.deepClone(window.SEED_DB);
      persist();
    },

    /* ---------- Accès de base ---------- */
    users() { return db.users; },
    user(id) { return db.users.find((u) => u.id === id) || null; },
    students() { return db.students; },
    student(id) { return db.students.find((s) => s.id === id) || null; },
    classes() { return db.classes; },
    klass(id) { return db.classes.find((c) => c.id === id) || null; },
    subjects() { return db.subjects; },
    subject(id) { return db.subjects.find((s) => s.id === id) || null; },
    fees() { return db.fees; },
    fee(id) { return db.fees.find((f) => f.id === id) || null; },
    payments() { return db.payments; },
    grades() { return db.grades; },
    timetable() { return db.timetable; },
    progressions() { return db.progressions; },
    hours() { return db.hours; },
    announcements() { return db.announcements; },
    convocations() { return db.convocations; },
    messages() { return db.messages; },
    audit() { return db.audit; },

    roleLabel(role) { return ROLES[role] || role; },
    userName(id) {
      const u = S.user(id);
      return u ? u.name : "Utilisateur inconnu";
    },
    studentName(st) {
      if (!st) return "—";
      return st.firstName + " " + st.lastName;
    },
    className(id) {
      const c = S.klass(id);
      return c ? c.name : "Classe non affectée";
    },
    subjectName(id) {
      const s = S.subject(id);
      return s ? s.name : "—";
    },
    classLabel(student) {
      return student ? S.className(student.classId) : "—";
    },
    userClasses(user) {
      if (!user) return [];
      if (user.role === "teacher") return user.classes || [];
      if (user.role === "student") {
        const st = S.student(user.studentId);
        return st ? [st.classId] : [];
      }
      if (user.role === "parent") return S.childrenOf(user.id).map((s) => s.classId);
      return [];
    },

    /* ---------- Session ---------- */
    currentUser() {
      const id = localStorage.getItem(SESSION_KEY);
      if (!id) return null;
      return S.user(id);
    },
    login(email, password) {
      const mail = String(email || "").trim().toLowerCase();
      const u = db.users.find((x) => String(x.email).toLowerCase() === mail);
      if (!u || u.password !== password) return { ok: false, error: "Adresse e-mail ou mot de passe incorrect." };
      if (u.active === false) return { ok: false, error: "Ce compte est désactivé. Contactez l'administration." };
      localStorage.setItem(SESSION_KEY, u.id);
      return { ok: true, user: u };
    },
    logout() { localStorage.removeItem(SESSION_KEY); },
    touchSession(userId) { localStorage.setItem(SESSION_KEY, userId); },

    can(user, key) {
      if (!user) return false;
      if (user.role === "admin") return !ADMIN_BLOCKED.includes(key);
      const base = ROLE_PERMS[user.role] || [];
      const deny = user.deny || [];
      const grant = user.grant || [];
      return base.includes(key) ? !deny.includes(key) : grant.includes(key);
    },

    /* ---------- Relations ---------- */
    classStudents(classId) {
      return Util.sortBy(db.students.filter((s) => s.classId === classId), (s) => s.lastName + s.firstName);
    },
    childrenOf(parentId) {
      return Util.sortBy(db.students.filter((s) => (s.parentIds || []).includes(parentId)), (s) => s.lastName);
    },
    teachersOfClass(classId) {
      const list = db.users.filter((u) => u.role === "teacher" && (u.classes || []).includes(classId));
      return Util.sortBy(list, (u) => {
        const st = S.subject(u.subjectId);
        return st ? st.short : u.name;
      });
    },
    teacherClasses(teacher) {
      if (!teacher || !teacher.classes) return [];
      return teacher.classes.map((id) => S.klass(id)).filter(Boolean);
    },
    teacherStudents(teacher) {
      const ids = new Set();
      (teacher.classes || []).forEach((cid) => S.classStudents(cid).forEach((st) => ids.add(st.id)));
      return [...ids].map((id) => S.student(id)).filter(Boolean);
    },
    teacherSubject(teacher) {
      return teacher ? S.subject(teacher.subjectId) : null;
    },
    parentName(st) {
      if (!st) return "—";
      const parents = (st.parentIds || []).map((id) => S.user(id)).filter(Boolean);
      return parents.length ? parents.map((p) => p.name).join(", ") : st.guardianName || "Non renseigné";
    },

    /* ---------- Notes ---------- */
    gradesFor(studentId, term) {
      return db.grades.filter((g) => g.studentId === studentId && (!term || g.term === term));
    },
    latestGrade(gs, type) {
      return Util.sortBy(gs.filter((g) => g.type === type), "date", "desc")[0] || null;
    },
    subjectAverages(studentId, term) {
      const st = S.student(studentId);
      if (!st) return [];
      const subs = db.classSubjects[st.classId] || [];
      return subs.map((subId) => {
        const gs = db.grades.filter((g) => g.studentId === studentId && g.subjectId === subId && g.term === term);
        if (!gs.length) return null;
        const dev = S.latestGrade(gs, "Devoir");
        const comp = S.latestGrade(gs, "Composition");
        const parts = [];
        if (dev) parts.push({ score: Number(dev.score), coef: Number(dev.coef) || 1 });
        if (comp) parts.push({ score: Number(comp.score), coef: Number(comp.coef) || 2 });
        const subj = S.subject(subId);
        if (!parts.length) return null;
        const avg = parts.reduce((s, p) => s + p.score * p.coef, 0) / parts.reduce((s, p) => s + p.coef, 0);
        return {
          subjectId: subId, subject: subj, teacherId: S.teacherIdForSubjectInClass(subId, st.classId),
          devoir: dev ? dev.score : null, composition: comp ? comp.score : null,
          average: avg, coef: subj ? subj.coef : 1,
        };
      }).filter(Boolean);
    },
    averageFor(studentId, term) {
      const rows = S.subjectAverages(studentId, term);
      if (!rows.length) return null;
      const totalCoef = rows.reduce((s, r) => s + (r.coef || 1), 0);
      return rows.reduce((s, r) => s + r.average * (r.coef || 1), 0) / totalCoef;
    },
    bulletin(studentId, term) {
      const st = S.student(studentId);
      if (!st) return null;
      const termName = term || db.school.term;
      const rows = S.subjectAverages(studentId, termName);
      const totalCoef = rows.reduce((s, r) => s + (r.coef || 1), 0);
      const average = totalCoef ? rows.reduce((s, r) => s + r.average * (r.coef || 1), 0) / totalCoef : null;
      const classMates = S.classStudents(st.classId);
      const ranked = classMates
        .map((m) => ({ id: m.id, avg: S.averageFor(m.id, termName) }))
        .filter((x) => x.avg !== null)
        .sort((a, b) => b.avg - a.avg);
      const position = ranked.findIndex((x) => x.id === studentId);
      return {
        student: st, term: termName, rows, totalCoef, average,
        rank: position >= 0 ? position + 1 : null,
        ranked: ranked.length, classSize: classMates.length,
        classAverage: ranked.length ? ranked.reduce((s, x) => s + x.avg, 0) / ranked.length : null,
        appreciation: appreciationFor(average),
      };
    },
    classAverage(classId, term) {
      const values = S.classStudents(classId).map((st) => S.averageFor(st.id, term)).filter((v) => v !== null);
      if (!values.length) return null;
      return values.reduce((s, v) => s + v, 0) / values.length;
    },
    teacherIdForSubjectInClass(subjectId, classId) {
      const found = db.timetable.find((e) => e.classId === classId && e.subjectId === subjectId);
      return found ? found.teacherId : null;
    },

    /* ---------- Finances ---------- */
    applicableFees(classId) {
      return db.fees.filter((f) => f.target === "all" || (f.classes || []).includes(classId));
    },
    studentExpected(student) {
      return S.applicableFees(student.classId).filter((f) => f.mandatory).reduce((s, f) => s + Number(f.amount), 0);
    },
    studentOptional(student) {
      return S.applicableFees(student.classId).filter((f) => !f.mandatory).reduce((s, f) => s + Number(f.amount), 0);
    },
    validPayments() { return db.payments.filter((p) => p.status !== "cancelled"); },
    studentPayments(studentId) {
      return Util.sortBy(db.payments.filter((p) => p.studentId === studentId), "date", "desc");
    },
    studentPaid(studentId) {
      return S.studentPayments(studentId).filter((p) => p.status !== "cancelled").reduce((s, p) => s + Number(p.amount), 0);
    },
    studentFinancials(student) {
      const expected = S.studentExpected(student);
      const optional = S.studentOptional(student);
      const paid = S.studentPaid(student.id);
      const balance = expected - paid;
      return {
        expected, optional, paid, balance: Math.max(0, balance), credit: Math.max(0, -balance),
        rate: expected ? Math.min(100, (paid / expected) * 100) : 0,
        mandatory: S.applicableFees(student.classId).filter((f) => f.mandatory),
      };
    },
    classFinancials(classId) {
      const sts = S.classStudents(classId);
      const expected = sts.reduce((s, st) => s + S.studentExpected(st), 0);
      const paid = sts.reduce((s, st) => s + S.studentPaid(st.id), 0);
      return { classId, students: sts.length, expected, paid, balance: Math.max(0, expected - paid), rate: expected ? (paid / expected) * 100 : 0 };
    },
    financeOverview() {
      const sts = db.students.filter((s) => s.status !== "Archivé");
      const expected = sts.reduce((s, st) => s + S.studentExpected(st), 0);
      const paid = sts.reduce((s, st) => s + S.studentPaid(st.id), 0);
      const valid = S.validPayments();
      const month = Fmt.monthKey(new Date());
      const today = Fmt.todayISO();
      return {
        students: sts.length, expected, paid, balance: Math.max(0, expected - paid),
        rate: expected ? (paid / expected) * 100 : 0,
        paymentsCount: valid.length,
        monthTotal: valid.filter((p) => String(p.date).slice(0, 7) === month).reduce((s, p) => s + Number(p.amount), 0),
        todayTotal: valid.filter((p) => p.date === today).reduce((s, p) => s + Number(p.amount), 0),
        pendingInscriptions: sts.filter((s) => s.status === "En attente").length,
      };
    },
    monthlyRevenue(n) {
      const months = Fmt.lastMonths(n || 6);
      return months.map((key) => ({
        key,
        label: Fmt.monthShort(key) + " " + key.slice(2, 4),
        total: S.validPayments().filter((p) => String(p.date).slice(0, 7) === key).reduce((s, p) => s + Number(p.amount), 0),
      }));
    },
    methodTotals() {
      const valid = S.validPayments();
      const total = valid.reduce((s, p) => s + Number(p.amount), 0) || 1;
      const methods = ["Mobile Money", "Espèces", "Virement"];
      return methods.map((m) => {
        const list = valid.filter((p) => p.method === m);
        const amount = list.reduce((s, p) => s + Number(p.amount), 0);
        return { method: m, amount, count: list.length, pct: (amount / total) * 100 };
      });
    },
    classRanking() {
      return db.classes.map((c) => ({ klass: c, ...S.classFinancials(c.id) })).sort((a, b) => b.rate - a.rate);
    },
    debtors(limit) {
      return Util.sortBy(db.students.map((st) => ({ student: st, fin: S.studentFinancials(st) })).filter((x) => x.fin.balance > 0), (x) => x.fin.balance, "desc").slice(0, limit || 8);
    },

    /* ---------- Enseignants ---------- */
    teacherStats(teacher) {
      const classes = S.teacherClasses(teacher);
      const students = S.teacherStudents(teacher);
      const month = Fmt.monthKey(new Date());
      const hours = db.hours.filter((h) => h.teacherId === teacher.id && String(h.date).slice(0, 7) === month);
      const totalHours = Util.sum(hours, "hours");
      const progress = db.progressions.filter((p) => p.teacherId === teacher.id);
      const progressAvg = progress.length
        ? progress.reduce((s, p) => s + (p.planned ? (p.done / p.planned) * 100 : 0), 0) / progress.length
        : 0;
      const classFin = classes.map((c) => S.classFinancials(c.id));
      return {
        teacher, classes, students, totalHours,
        amount: totalHours * (Number(teacher.rate) || 0),
        progressAvg,
        validatedProgress: progress.filter((p) => p.validated).length,
        progressCount: progress.length,
        expected: classFin.reduce((s, c) => s + c.expected, 0),
        paid: classFin.reduce((s, c) => s + c.paid, 0),
      };
    },
    teacherHours(teacherId, monthKey) {
      return Util.sortBy(
        db.hours.filter((h) => h.teacherId === teacherId && (!monthKey || String(h.date).slice(0, 7) === monthKey)),
        "date", "desc"
      );
    },
    teacherProgressions(teacherId) {
      return db.progressions.filter((p) => p.teacherId === teacherId).map((p) => ({
        ...p, klass: S.klass(p.classId), subject: S.subject(p.subjectId),
      }));
    },
    progressionsOverview() {
      return db.progressions.map((p) => ({
        ...p,
        teacher: S.user(p.teacherId),
        klass: S.klass(p.classId),
        subject: S.subject(p.subjectId),
        pct: p.planned ? (p.done / p.planned) * 100 : 0,
      }));
    },

    /* ---------- Emplois du temps ---------- */
    timetableForClass(classId) {
      return Util.sortBy(db.timetable.filter((e) => e.classId === classId), (e) => e.day * 1000 + Number(e.start.replace(":", "")));
    },
    timetableForTeacher(teacherId) {
      return Util.sortBy(db.timetable.filter((e) => e.teacherId === teacherId), (e) => e.day * 1000 + Number(e.start.replace(":", "")));
    },
    todayTimetable(teacherId) {
      const jsDay = new Date().getDay();
      const day = jsDay === 0 ? 0 : jsDay - 1;
      return S.timetableForTeacher(teacherId).filter((e) => e.day === day);
    },

    /* ---------- Communication ---------- */
    announcementsFor(user) {
      return Util.sortBy(db.announcements.filter((a) => audienceMatches(a, user)), "date", "desc");
    },
    publicAnnouncements() {
      return Util.sortBy(db.announcements.filter((a) => a.audience.scope === "public"), "date", "desc");
    },
    canSeeAnnouncement(a, user) { return audienceMatches(a, user); },
    conversationsFor(user) {
      return Util.sortBy(db.messages.filter((m) => (m.toIds || []).includes(user.id)), "date", "desc");
    },
    sentMessages(user) {
      return Util.sortBy(db.messages.filter((m) => m.fromId === user.id), "date", "desc");
    },
    convocationsFor(user) {
      return Util.sortBy(db.convocations.filter((c) => convocationMatches(c, user)), "createdAt", "desc");
    },
    sentConvocations(user) {
      return Util.sortBy(db.convocations.filter((c) => c.authorId === user.id), "createdAt", "desc");
    },
    notifications(user) {
      if (!user) return { messages: 0, convocations: 0, announcements: 0, total: 0 };
      const messages = S.conversationsFor(user).filter((m) => !(m.readBy || []).includes(user.id)).length;
      const convocations = S.convocationsFor(user).filter((c) => !(c.ackBy || []).includes(user.id)).length;
      const announcements = S.announcementsFor(user).filter((a) => !(a.seenBy || []).includes(user.id)).length;
      return { messages, convocations, announcements, total: messages + convocations + announcements };
    },
    markMessageRead(id, userId) {
      const m = db.messages.find((x) => x.id === id);
      if (!m) return;
      m.readBy = Util.unique([...(m.readBy || []), userId]);
      persist();
    },
    markAllMessagesRead(userId) {
      db.messages.forEach((m) => {
        if ((m.toIds || []).includes(userId)) m.readBy = Util.unique([...(m.readBy || []), userId]);
      });
      persist();
    },
    ackConvocation(id, userId) {
      const c = db.convocations.find((x) => x.id === id);
      if (!c) return;
      c.ackBy = Util.unique([...(c.ackBy || []), userId]);
      persist();
    },
    markAnnouncementSeen(id, userId) {
      const a = db.announcements.find((x) => x.id === id);
      if (!a) return;
      a.seenBy = Util.unique([...(a.seenBy || []), userId]);
      persist();
    },

    audienceLabel(a) {
      const aud = a.audience || {};
      if (aud.scope === "public") return "Public";
      if (aud.scope === "all") return "Tout le lycée";
      if (aud.scope === "roles") return (aud.roles || []).map((r) => ROLES[r] || r).join(", ");
      if (aud.scope === "classes") return (aud.classes || []).map((c) => S.className(c)).join(", ");
      if (aud.scope === "users") return (aud.users || []).map((id) => S.userName(id)).join(", ");
      return "—";
    },
    convocationTargetLabel(c) {
      if (c.targetType === "roles") return (c.roles || []).map((r) => ROLES[r] || r).join(", ");
      return (c.userIds || []).map((id) => S.userName(id)).join(", ");
    },

    /* ---------- Écritures ---------- */
    log(action, details, actorId) {
      db.audit.unshift({ id: Util.uid("audit"), at: new Date().toISOString(), actorId: actorId || null, action, details });
      persist();
    },
    createUser(data, actorId) {
      const email = String(data.email || "").trim().toLowerCase();
      if (db.users.some((u) => String(u.email).toLowerCase() === email)) return { ok: false, error: "Cette adresse e-mail est déjà utilisée." };
      if (data.role === "director") return { ok: false, error: "Le compte du Directeur est protégé et ne peut pas être créé depuis l'administration." };
      const user = {
        id: Util.uid("u"),
        role: data.role,
        name: data.name,
        email,
        password: data.password || "demo-only",
        phone: data.phone || "",
        title: data.title || ROLES[data.role] || "",
        active: data.active !== false,
        pendingApproval: data.pendingApproval === true,
        grant: data.grant || [],
        deny: data.deny || [],
        classes: data.classes || [],
        subjectId: data.subjectId || null,
        rate: data.rate || 0,
        bio: data.bio || "",
        office: data.office || "",
        studentId: data.studentId || null,
        hiredAt: data.hiredAt || Fmt.todayISO(),
        createdAt: Fmt.todayISO(),
      };
      db.users.push(user);
      persist();
      S.log("user.create", "Création du compte " + user.name + " (" + ROLES[user.role] + ").", actorId);
      return { ok: true, user };
    },
    updateUser(id, patch, actorId) {
      const u = S.user(id);
      if (!u) return { ok: false, error: "Utilisateur introuvable." };
      if (u.protected && actorId !== u.id) return { ok: false, error: "Le compte du Directeur est protégé. Seul le Directeur peut le modifier depuis son propre compte." };
      if (patch.email) {
        const email = String(patch.email).trim().toLowerCase();
        if (db.users.some((x) => x.id !== id && String(x.email).toLowerCase() === email)) return { ok: false, error: "Cette adresse e-mail est déjà utilisée." };
        patch.email = email;
      }
      if (patch.role === "director" && u.role !== "director") return { ok: false, error: "Le rôle Directeur est réservé au compte protégé." };
      Object.assign(u, patch);
      persist();
      S.log("user.update", "Mise à jour du compte " + u.name + ".", actorId);
      return { ok: true, user: u };
    },
    changePassword(userId, oldPassword, newPassword, actorId) {
      const u = S.user(userId);
      if (!u) return { ok: false, error: "Compte introuvable." };
      if (oldPassword !== undefined && u.password !== oldPassword) return { ok: false, error: "Le mot de passe actuel est incorrect." };
      if (!newPassword || String(newPassword).length < 6) return { ok: false, error: "Le nouveau mot de passe doit contenir au moins 6 caractères." };
      u.password = newPassword;
      persist();
      S.log("user.password", "Mot de passe modifié pour " + u.name + ".", actorId || userId);
      return { ok: true };
    },
    createPayment(data, actorId) {
      const st = S.student(data.studentId);
      if (!st) return { ok: false, error: "Élève introuvable." };
      const amount = Number(data.amount) || 0;
      if (amount <= 0) return { ok: false, error: "Le montant doit être supérieur à zéro." };
      const payment = {
        id: Util.uid("pay"),
        studentId: st.id,
        feeId: data.feeId || null,
        label: data.label || "Paiement",
        amount,
        method: data.method || "Espèces",
        reference: data.reference || S.nextReceipt(),
        date: data.date || Fmt.todayISO(),
        recordedBy: actorId,
        status: "valid",
        cancelReason: "",
        cancelledBy: "",
        note: data.note || "",
      };
      db.payments.push(payment);
      persist();
      S.log("payment.create", "Paiement de " + Fmt.money(amount) + " enregistré pour " + S.studentName(st) + " (" + payment.reference + ").", actorId);
      return { ok: true, payment };
    },
    cancelPayment(id, reason, actorId) {
      const p = db.payments.find((x) => x.id === id);
      if (!p) return { ok: false, error: "Paiement introuvable." };
      if (p.status === "cancelled") return { ok: false, error: "Ce paiement est déjà annulé." };
      if (!reason || !String(reason).trim()) return { ok: false, error: "Le motif d'annulation est obligatoire." };
      p.status = "cancelled";
      p.cancelReason = String(reason).trim();
      p.cancelledBy = actorId;
      persist();
      const st = S.student(p.studentId);
      S.log("payment.cancel", "Annulation du paiement " + p.reference + " (" + Fmt.money(p.amount) + ") pour " + (st ? S.studentName(st) : "élève") + ". Motif : " + p.cancelReason, actorId);
      return { ok: true, payment: p };
    },
    nextReceipt() {
      const year = new Date().getFullYear();
      const n = db.payments.length + 1001;
      return "REC-" + year + "-" + n;
    },
    nextMatricule() {
      const year = String(new Date().getFullYear()).slice(2);
      const nums = db.students.map((s) => {
        const m = String(s.matricule).match(/(\d+)$/);
        return m ? Number(m[1]) : 0;
      });
      const next = Math.max(0, ...nums) + 1;
      return "LP" + year + "-" + String(next).padStart(4, "0");
    },
    addStudent(data, actorId) {
      const st = {
        id: Util.uid("st"),
        firstName: data.firstName,
        lastName: data.lastName,
        matricule: data.matricule || S.nextMatricule(),
        gender: data.gender || "F",
        birth: data.birth || "",
        classId: data.classId,
        parentIds: data.parentIds || [],
        guardianName: data.guardianName || "",
        guardianPhone: data.guardianPhone || "",
        status: data.status || "Inscrit",
        enrolledAt: data.enrolledAt || Fmt.todayISO(),
        address: data.address || "",
      };
      db.students.push(st);
      persist();
      S.log("student.create", "Inscription de " + S.studentName(st) + " en " + S.className(st.classId) + ".", actorId);
      return { ok: true, student: st };
    },
    updateStudent(id, patch, actorId) {
      const st = S.student(id);
      if (!st) return { ok: false, error: "Élève introuvable." };
      Object.assign(st, patch);
      persist();
      S.log("student.update", "Mise à jour du dossier de " + S.studentName(st) + ".", actorId);
      return { ok: true, student: st };
    },
    addFee(data, actorId) {
      const fee = {
        id: Util.uid("fee"),
        label: data.label,
        amount: Number(data.amount) || 0,
        type: data.type || "Autre",
        target: data.target || "all",
        classes: data.classes || [],
        mandatory: data.mandatory !== false,
        due: data.due || "",
      };
      db.fees.push(fee);
      persist();
      S.log("fee.create", "Nouveau frais : " + fee.label + " (" + Fmt.money(fee.amount) + ").", actorId);
      return { ok: true, fee };
    },
    updateFee(id, patch, actorId) {
      const f = db.fees.find((x) => x.id === id);
      if (!f) return { ok: false, error: "Frais introuvable." };
      Object.assign(f, patch);
      persist();
      S.log("fee.update", "Mise à jour du frais : " + f.label + ".", actorId);
      return { ok: true, fee: f };
    },
    deleteFee(id, actorId) {
      const f = db.fees.find((x) => x.id === id);
      if (!f) return { ok: false, error: "Frais introuvable." };
      db.fees = db.fees.filter((x) => x.id !== id);
      persist();
      S.log("fee.delete", "Suppression du frais : " + f.label + ".", actorId);
      return { ok: true };
    },
    addAnnouncement(data, actorId) {
      const a = {
        id: Util.uid("an"),
        title: data.title,
        category: data.category || "Info",
        date: data.date || Fmt.todayISO(),
        authorId: actorId,
        pinned: !!data.pinned,
        audience: data.audience || { scope: "all", roles: [], classes: [], users: [] },
        excerpt: data.excerpt || String(data.body || "").slice(0, 180),
        body: data.body || "",
        seenBy: [],
      };
      db.announcements.unshift(a);
      persist();
      S.log("announcement.publish", "Publication : " + a.title, actorId);
      return { ok: true, announcement: a };
    },
    addMessage(data) {
      const m = {
        id: Util.uid("msg"),
        fromId: data.fromId,
        toIds: Util.unique(data.toIds || []),
        subject: data.subject,
        body: data.body,
        date: new Date().toISOString(),
        readBy: [],
      };
      db.messages.push(m);
      persist();
      S.log("message.send", "Message « " + m.subject + " » envoyé à " + m.toIds.length + " destinataire(s).", data.fromId);
      return { ok: true, message: m };
    },
    addConvocation(data, actorId) {
      const c = {
        id: Util.uid("cv"),
        authorId: actorId,
        targetType: data.targetType || "users",
        roles: data.roles || [],
        userIds: data.userIds || [],
        motif: data.motif,
        date: data.date,
        time: data.time || "09:00",
        place: data.place || "Secrétariat",
        studentId: data.studentId || "",
        message: data.message || "",
        createdAt: new Date().toISOString(),
        ackBy: [],
      };
      db.convocations.unshift(c);
      persist();
      S.log("convocation.create", "Convocation « " + c.motif + " » le " + c.date + ".", actorId);
      return { ok: true, convocation: c };
    },
    removeAnnouncement(id, actorId) {
      const a = db.announcements.find((x) => x.id === id);
      if (!a) return { ok: false };
      db.announcements = db.announcements.filter((x) => x.id !== id);
      persist();
      S.log("announcement.delete", "Suppression de l'annonce : " + a.title, actorId);
      return { ok: true };
    },
  };

  function appreciationFor(avg) {
    if (avg === null || avg === undefined) return "En attente d'évaluations";
    if (avg >= 16) return "Excellent trimestre. Travail remarquable et grande maîtrise.";
    if (avg >= 14) return "Très bons résultats. Poursuivez avec la même exigence.";
    if (avg >= 12) return "Ensemble satisfaisant. Des progrès réguliers sont possibles.";
    if (avg >= 10) return "Résultats justes. Un effort plus soutenu est attendu.";
    return "Résultats fragiles. Un accompagnement et un travail personnel régulier sont nécessaires.";
  }

  function userClassIds(user) {
    if (!user) return [];
    if (user.role === "student") {
      const st = S.student(user.studentId);
      return st ? [st.classId] : [];
    }
    if (user.role === "parent") return S.childrenOf(user.id).map((s) => s.classId);
    if (user.role === "teacher") return user.classes || [];
    return [];
  }

  function audienceMatches(a, user) {
    const aud = a.audience || { scope: "public" };
    if (aud.scope === "public") return true;
    if (!user) return false;
    if (aud.scope === "all") return true;
    if (aud.scope === "roles" && (aud.roles || []).includes(user.role)) return true;
    if (aud.scope === "users" && (aud.users || []).includes(user.id)) return true;
    if (aud.scope === "classes") {
      const ids = userClassIds(user);
      return ids.some((id) => (aud.classes || []).includes(id));
    }
    return false;
  }

  function convocationMatches(c, user) {
    if (!user) return false;
    if (c.targetType === "roles" && (c.roles || []).includes(user.role)) return true;
    if (c.targetType === "users" && (c.userIds || []).includes(user.id)) return true;
    return false;
  }

  window.Store = S;
})();
