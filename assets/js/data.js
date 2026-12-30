/* Données de démonstration du Lycée Les Palmiers. */
(function () {
  "use strict";

  const PASSWORD = "demo-only";

  const school = {
    name: "Lycée Les Palmiers",
    short: "LP",
    motto: "Savoir, rigueur et ouverture",
    city: "Bangui",
    country: "Centrafrique",
    address: "Avenue des Palmiers, quartier Centre-ville — Bangui",
    phone: "+236 70 12 34 56",
    email: "contact@lespalmiers.cm",
    bp: "BP 4512 Bangui",
    year: "2026 – 2027",
    term: "Trimestre 1",
    terms: ["Trimestre 1", "Trimestre 2", "Trimestre 3"],
    directorName: "M. Emmanuel Fotso",
    founded: 1998,
    successRate: 94,
    hours: "Lun – Ven : 7h30 – 17h30 · Sam : 8h – 12h",
  };

  const subjects = [
    { id: "math", name: "Mathématiques", short: "MATH", coef: 4, color: "#B05A35" },
    { id: "francais", name: "Français", short: "FRAN", coef: 4, color: "#6D5C8C" },
    { id: "anglais", name: "Anglais", short: "ANGL", coef: 3, color: "#3E6A8F" },
    { id: "pc", name: "Physique-Chimie", short: "PHCH", coef: 3, color: "#3C7259" },
    { id: "svt", name: "Sciences de la vie et de la terre", short: "SVT", coef: 2, color: "#7C8C46" },
    { id: "hg", name: "Histoire-Géographie", short: "HIGE", coef: 2, color: "#A9772F" },
    { id: "info", name: "Informatique", short: "INFO", coef: 2, color: "#4C6B78" },
    { id: "philo", name: "Philosophie", short: "PHIL", coef: 2, color: "#8A5A44" },
    { id: "eco", name: "Économie", short: "ECON", coef: 3, color: "#96703C" },
  ];

  const classes = [
    { id: "c1", name: "Seconde A", level: "Seconde", room: "Salle 12", titulaireId: "u-t2" },
    { id: "c2", name: "Seconde C", level: "Seconde", room: "Salle 14", titulaireId: "u-t1" },
    { id: "c3", name: "Première A4", level: "Première", room: "Salle 7", titulaireId: "u-t8" },
    { id: "c4", name: "Première C", level: "Première", room: "Salle 9", titulaireId: "u-t4" },
    { id: "c5", name: "Terminale A4", level: "Terminale", room: "Salle 3", titulaireId: "u-t9" },
    { id: "c6", name: "Terminale C", level: "Terminale", room: "Salle 5", titulaireId: "u-t1" },
    { id: "c7", name: "Terminale D", level: "Terminale", room: "Salle 6", titulaireId: "u-t5" },
  ];

  const classSubjects = {
    c1: ["math", "francais", "anglais", "pc", "svt", "hg", "info"],
    c2: ["math", "francais", "anglais", "pc", "svt", "hg", "info"],
    c3: ["francais", "anglais", "math", "hg", "philo", "eco", "svt"],
    c4: ["math", "pc", "svt", "francais", "anglais", "info"],
    c5: ["francais", "anglais", "math", "hg", "philo", "eco"],
    c6: ["math", "pc", "svt", "francais", "anglais", "philo"],
    c7: ["math", "pc", "svt", "francais", "anglais", "philo"],
  };

  const teacherAssignment = {
    math: "u-t1",
    francais: "u-t2",
    anglais: "u-t3",
    pc: "u-t4",
    svt: "u-t5",
    hg: "u-t6",
    info: "u-t7",
    philo: "u-t8",
    eco: "u-t9",
  };

  const teacherSeed = [
    { id: "u-t1", name: "Jean-Pierre Mbarga", first: "Jean-Pierre", last: "Mbarga", subjectId: "math", rate: 4500, office: "Bureau des professeurs — 3", phone: "+236 77 41 20 18", classes: ["c1", "c2", "c3", "c4", "c6", "c7"], hiredAt: "2018-09-03", bio: "Agrégé de mathématiques, responsable de la préparation aux concours scientifiques et du club de logique." },
    { id: "u-t2", name: "Clarisse Ateba", first: "Clarisse", last: "Ateba", subjectId: "francais", rate: 4200, office: "Bureau des professeurs — 1", phone: "+236 55 08 76 32", classes: ["c1", "c2", "c3", "c4", "c5", "c6", "c7"], hiredAt: "2015-09-01", bio: "Professeure de lettres modernes, animatrice de l'atelier d'écriture et du journal du lycée." },
    { id: "u-t3", name: "Fatou Ndiaye", first: "Fatou", last: "Ndiaye", subjectId: "anglais", rate: 4000, office: "Bureau des professeurs — 2", phone: "+236 94 15 64 07", classes: ["c1", "c2", "c3", "c4", "c5", "c6", "c7"], hiredAt: "2020-09-07", bio: "Coordinatrice des échanges linguistiques et du club English Speaking." },
    { id: "u-t4", name: "Samuel Owona", first: "Samuel", last: "Owona", subjectId: "pc", rate: 4300, office: "Laboratoire de sciences", phone: "+236 78 90 23 51", classes: ["c1", "c2", "c4", "c6", "c7"], hiredAt: "2016-09-05", bio: "Professeur de physique-chimie, responsable du laboratoire et des projets scientifiques." },
    { id: "u-t5", name: "Alice Tchoumi", first: "Alice", last: "Tchoumi", subjectId: "svt", rate: 3900, office: "Bureau des professeurs — 4", phone: "+236 91 33 45 87", classes: ["c1", "c2", "c3", "c4", "c6", "c7"], hiredAt: "2017-09-04", bio: "Professeure de SVT, référente santé et environnement du lycée." },
    { id: "u-t6", name: "Idriss Bakari", first: "Idriss", last: "Bakari", subjectId: "hg", rate: 3800, office: "Bureau des professeurs — 5", phone: "+236 96 71 12 09", classes: ["c1", "c2", "c3", "c4", "c5"], hiredAt: "2019-09-02", bio: "Professeur d'histoire-géographie, encadre le club patrimoine et les sorties pédagogiques." },
    { id: "u-t7", name: "Paul Essomba", first: "Paul", last: "Essomba", subjectId: "info", rate: 3700, office: "Salle informatique", phone: "+236 70 42 88 15", classes: ["c1", "c2", "c4"], hiredAt: "2021-09-06", bio: "Professeur d'informatique, développeur du club robotique et de la plateforme numérique." },
    { id: "u-t8", name: "Adèle Nkodo", first: "Adèle", last: "Nkodo", subjectId: "philo", rate: 4000, office: "Bureau des professeurs — 6", phone: "+236 99 27 63 40", classes: ["c3", "c5", "c6", "c7"], hiredAt: "2014-09-01", bio: "Professeure de philosophie, coordonnatrice des débats et de la semaine de la culture." },
    { id: "u-t9", name: "Chantal Ngo", first: "Chantal", last: "Ngo", subjectId: "eco", rate: 4100, office: "Bureau des professeurs — 7", phone: "+236 75 18 90 26", classes: ["c3", "c5"], hiredAt: "2018-09-03", bio: "Professeure d'économie, référente orientation et entrepreneuriat." },
  ];

  const teachers = teacherSeed.map((t) => ({
    id: t.id,
    role: "teacher",
    name: t.name,
    email:
      "prof." +
      t.last.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "") +
      "@lespalmiers.cm",
    password: PASSWORD,
    phone: t.phone,
    title: "Professeur de " + subjects.find((s) => s.id === t.subjectId).name,
    subjectId: t.subjectId,
    classes: t.classes,
    rate: t.rate,
    office: t.office,
    bio: t.bio,
    hiredAt: t.hiredAt,
    active: true,
    grant: [],
    deny: [],
    createdAt: t.hiredAt,
  }));

  const users = [
    {
      id: "u-admin", role: "admin", name: "Serge Mballa", email: "admin@lespalmiers.cm", password: PASSWORD,
      phone: "+236 99 00 11 22", title: "Administrateur système", active: true, grant: [], deny: [],
      createdAt: "2026-08-20",
    },
    {
      id: "u-director", role: "director", name: "Emmanuel Fotso", email: "direction@lespalmiers.cm", password: PASSWORD,
      phone: "+236 90 12 34 56", title: "Directeur du lycée", active: true, grant: [], deny: [],
      createdAt: "2026-08-15", protected: true,
    },
    {
      id: "u-studies", role: "studies", name: "Solange Etoa", email: "etudes@lespalmiers.cm", password: PASSWORD,
      phone: "+236 77 30 44 12", title: "Directrice des études", active: true, grant: [], deny: [],
      createdAt: "2026-08-16",
    },
    {
      id: "u-secretary", role: "secretary", name: "Clarisse Ngo Bell", email: "secretariat@lespalmiers.cm", password: PASSWORD,
      phone: "+236 55 62 71 08", title: "Secrétaire générale", active: true, grant: [], deny: [],
      createdAt: "2026-08-17",
    },
    {
      id: "u-staff", role: "staff", name: "Hubert Nana", email: "surveillance@lespalmiers.cm", password: PASSWORD,
      phone: "+236 94 10 52 76", title: "Surveillant général", active: true, grant: [], deny: [],
      createdAt: "2026-08-18",
    },
    ...teachers,
    {
      id: "u-parent1", role: "parent", name: "Marie Ngono", email: "m.ngono@mail.com", password: PASSWORD,
      phone: "+236 78 11 23 45", title: "Parent d'élève", active: true, grant: [], deny: [], createdAt: "2026-09-10",
    },
    {
      id: "u-parent2", role: "parent", name: "Bernard Fotso", email: "b.fotso@mail.com", password: PASSWORD,
      phone: "+236 71 98 04 32", title: "Parent d'élève", active: true, grant: [], deny: [], createdAt: "2026-09-11",
    },
    {
      id: "u-parent3", role: "parent", name: "Sylvie Abena", email: "s.abena@mail.com", password: PASSWORD,
      phone: "+236 96 44 18 72", title: "Parent d'élève", active: true, grant: [], deny: [], createdAt: "2026-09-12",
    },
    {
      id: "u-parent4", role: "parent", name: "Rose Kamdem", email: "r.kamdem@mail.com", password: PASSWORD,
      phone: "+236 90 37 66 29", title: "Parent d'élève", active: true, grant: [], deny: [], createdAt: "2026-09-13",
    },
    {
      id: "u-parent5", role: "parent", name: "Jeanne Mbarga", email: "j.mbarga@mail.com", password: PASSWORD,
      phone: "+236 73 51 09 84", title: "Parent d'élève", active: true, grant: [], deny: [], createdAt: "2026-09-14",
    },
    {
      id: "u-parent6", role: "parent", name: "Aïcha Ndiaye", email: "a.ndiaye@mail.com", password: PASSWORD,
      phone: "+236 95 28 31 60", title: "Parent d'élève", active: true, grant: [], deny: [], createdAt: "2026-09-15",
    },
    {
      id: "u-student1", role: "student", name: "Julie Ngo Ngono", email: "julie.ngono@mail.com", password: PASSWORD,
      phone: "+236 78 11 23 45", title: "Élève — Terminale C", active: true, studentId: "st1",
      grant: [], deny: [], createdAt: "2026-09-10",
    },
  ];

  const studentSeed = [
    ["st1", "Julie", "Ngo Ngono", "LP26-0101", "F", "2010-04-18", "c6", ["u-parent1"], "Marie Ngono", "+236 78 11 23 45"],
    ["st2", "Arnaud", "Fotso", "LP26-0102", "M", "2009-11-02", "c7", ["u-parent2"], "Bernard Fotso", "+236 71 98 04 32"],
    ["st3", "David", "Ngono", "LP26-0103", "M", "2012-06-25", "c1", ["u-parent1"], "Marie Ngono", "+236 78 11 23 45"],
    ["st4", "Grace", "Abena", "LP26-0104", "F", "2011-01-14", "c3", ["u-parent3"], "Sylvie Abena", "+236 96 44 18 72"],
    ["st5", "Yann", "Kamdem", "LP26-0105", "M", "2010-09-30", "c4", ["u-parent4"], "Rose Kamdem", "+236 90 37 66 29"],
    ["st6", "Laura", "Mbarga", "LP26-0106", "F", "2010-03-08", "c6", ["u-parent5"], "Jeanne Mbarga", "+236 73 51 09 84"],
    ["st7", "Franck", "Ateba", "LP26-0107", "M", "2012-08-19", "c2", [], "Pauline Ateba", "+236 74 12 09 33"],
    ["st8", "Amina", "Ndiaye", "LP26-0108", "F", "2012-12-05", "c2", ["u-parent6"], "Aïcha Ndiaye", "+236 95 28 31 60"],
    ["st9", "Bruno", "Owona", "LP26-0109", "M", "2009-07-21", "c7", [], "Martine Owona", "+236 55 41 72 30"],
    ["st10", "Esther", "Tchoumi", "LP26-0110", "F", "2011-05-12", "c3", [], "Albert Tchoumi", "+236 90 82 14 65"],
    ["st11", "Samir", "Bakari", "LP26-0111", "M", "2010-02-27", "c6", [], "Aïssatou Bakari", "+236 96 20 73 18"],
    ["st12", "Lydie", "Essomba", "LP26-0112", "F", "2012-04-03", "c1", [], "Georges Essomba", "+236 70 36 52 94"],
    ["st13", "Kevin", "Mballa", "LP26-0113", "M", "2010-10-17", "c6", [], "Cécile Mballa", "+236 78 64 12 50"],
    ["st14", "Sarah", "Nkoulou", "LP26-0114", "F", "2011-03-23", "c4", [], "Pierre Nkoulou", "+236 91 05 87 42"],
    ["st15", "Eric", "Djoumessi", "LP26-0115", "M", "2009-12-09", "c7", [], "Monique Djoumessi", "+236 75 39 20 61"],
    ["st16", "Chantal", "Mbappe", "LP26-0116", "F", "2012-07-15", "c1", [], "Roger Mbappe", "+236 99 71 36 25"],
    ["st17", "Bertrand", "Nana", "LP26-0117", "M", "2009-02-11", "c5", [], "Odile Nana", "+236 55 20 48 17"],
    ["st18", "Inès", "Manga", "LP26-0118", "F", "2009-06-30", "c5", [], "Alphonse Manga", "+236 94 66 31 08"],
    ["st19", "Rosine", "Talla", "LP26-0119", "F", "2009-08-22", "c5", [], "David Talla", "+236 77 85 12 39"],
    ["st20", "Michel", "Ebode", "LP26-0120", "M", "2009-10-04", "c5", [], "Suzanne Ebode", "+236 71 43 90 58"],
  ];

  const students = studentSeed.map((s, i) => ({
    id: s[0], firstName: s[1], lastName: s[2], matricule: s[3], gender: s[4], birth: s[5],
    classId: s[6], parentIds: s[7], guardianName: s[8], guardianPhone: s[9],
    status: i === 16 ? "En attente" : "Inscrit", enrolledAt: "2026-09-" + String(3 + (i % 24)).padStart(2, "0"),
    address: "Bangui",
  }));

  const fees = [
    { id: "f1", label: "Frais d'inscription 2026 – 2027", amount: 25000, type: "Inscription", target: "all", classes: [], mandatory: true, due: "2026-09-30" },
    { id: "f2", label: "Scolarité — 1ère tranche", amount: 70000, type: "Scolarité", target: "all", classes: [], mandatory: true, due: "2026-10-15" },
    { id: "f3", label: "Scolarité — 2e tranche", amount: 70000, type: "Scolarité", target: "all", classes: [], mandatory: true, due: "2027-01-15" },
    { id: "f4", label: "Tenue scolaire", amount: 15000, type: "Autre", target: "all", classes: [], mandatory: true, due: "2026-10-31" },
    { id: "f5", label: "Cantine — trimestre", amount: 30000, type: "Autre", target: "all", classes: [], mandatory: false, due: "2026-10-10" },
    { id: "f6", label: "Frais de laboratoire (séries C et D)", amount: 12000, type: "Autre", target: "classes", classes: ["c4", "c6", "c7"], mandatory: true, due: "2026-10-31" },
  ];

  const payments = [];
  let payNo = 0;
  const methods = ["Mobile Money", "Espèces", "Virement"];
  function pay(student, fee, date, methodIndex, status, reason) {
    payNo++;
    payments.push({
      id: "pay" + payNo,
      studentId: student.id,
      feeId: fee.id,
      label: fee.label,
      amount: fee.amount,
      method: methods[methodIndex % 3],
      reference: "REC-2026-" + String(1000 + payNo),
      date,
      recordedBy: "u-secretary",
      status: status || "valid",
      cancelReason: reason || "",
      cancelledBy: status === "cancelled" ? "u-director" : "",
      note: "",
    });
  }

  students.forEach((st, i) => {
    const f1 = fees[0], f2 = fees[1], f3 = fees[2], f4 = fees[3], f5 = fees[4], f6 = fees[5];
    if (i % 9 !== 5) pay(st, f1, "2026-09-" + String(4 + (i % 20)).padStart(2, "0"), i, i === 7 ? "cancelled" : "valid", i === 7 ? "Chèque sans provision" : "");
    if (i % 6 !== 4) pay(st, f2, "2026-10-" + String(2 + (i % 25)).padStart(2, "0"), i + 1);
    if (i % 3 !== 2) pay(st, f4, "2026-10-" + String(6 + (i % 21)).padStart(2, "0"), i + 2);
    if (i % 4 === 0) pay(st, f5, "2026-11-" + String(3 + (i % 20)).padStart(2, "0"), i);
    if (i % 7 === 0) pay(st, f3, "2026-12-" + String(2 + (i % 9)).padStart(2, "0"), i + 1);
    if (["c4", "c6", "c7"].includes(st.classId) && i % 3 !== 1) {
      pay(st, f6, "2026-10-" + String(9 + (i % 16)).padStart(2, "0"), i + 2);
    }
  });
  // Deuxième annulation pour illustrer le suivi du directeur.
  pay(students[12], fees[1], "2026-10-19", 2, "cancelled", "Doublon — reçu émis deux fois");

  const grades = [];
  let gradeNo = 0;
  const pseudo = (n) => ((n * 9301 + 49297) % 233280) / 233280;
  students.forEach((st, si) => {
    (classSubjects[st.classId] || []).forEach((subId, k) => {
      ["Devoir", "Composition"].forEach((type, ti) => {
        const base = 8 + Math.round(pseudo(si * 17 + k * 7 + ti * 3) * 11);
        gradeNo++;
        grades.push({
          id: "g" + gradeNo,
          studentId: st.id,
          classId: st.classId,
          subjectId: subId,
          teacherId: teacherAssignment[subId],
          term: "Trimestre 1",
          type,
          score: Math.min(20, base),
          max: 20,
          coef: ti === 1 ? 2 : 1,
          date: ti === 1 ? "2026-11-24" : "2026-11-10",
          comment: "",
        });
      });
    });
  });

  const timetable = [];
  const slots = [["07:30", "09:30"], ["09:45", "11:45"], ["13:00", "15:00"], ["15:15", "17:15"]];
  let ttNo = 0;
  classes.forEach((c, ci) => {
    const subs = classSubjects[c.id];
    for (let d = 0; d < 5; d++) {
      for (let s = 0; s < 4; s++) {
        if ((d === 2 && s >= 3) || (d === 4 && s === 3)) continue;
        const subId = subs[(d * 3 + s + ci) % subs.length];
        ttNo++;
        timetable.push({
          id: "tt" + ttNo,
          classId: c.id,
          day: d,
          start: slots[s][0],
          end: slots[s][1],
          subjectId: subId,
          teacherId: teacherAssignment[subId],
          room: c.room,
        });
      }
    }
  });

  const progressions = [];
  const chapterNames = ["Séquence 1 · Fondamentaux", "Séquence 2 · Approfondissement", "Séquence 3 · Applications", "Séquence 4 · Évaluations"];
  teachers.forEach((t, ti) => {
    t.classes.forEach((cid, ci) => {
      const planned = [48, 60, 72][(ti + ci) % 3];
      const done = Math.max(18, planned - 8 - ((ti * 3 + ci * 5) % 22));
      const doneChapters = Math.floor((done / planned) * 4);
      progressions.push({
        id: "prog_" + t.id + "_" + cid,
        teacherId: t.id,
        classId: cid,
        subjectId: t.subjectId,
        term: "Trimestre 1",
        planned,
        done,
        chapters: chapterNames.map((title, idx) => ({
          title,
          status: idx < doneChapters ? "done" : idx === doneChapters ? "progress" : "pending",
        })),
        validated: (ti + ci) % 4 !== 0,
        note: "",
        updatedAt: "2026-12-09",
      });
    });
  });

  const hours = [];
  const hourDates = [
    ["2026-10-06", 2], ["2026-10-13", 3], ["2026-10-20", 2], ["2026-10-27", 3],
    ["2026-11-03", 2], ["2026-11-05", 3], ["2026-11-10", 2], ["2026-11-17", 3],
    ["2026-11-24", 2], ["2026-11-26", 3], ["2026-12-01", 2], ["2026-12-03", 3],
    ["2026-12-08", 2], ["2026-12-10", 3],
  ];
  let hourNo = 0;
  teachers.forEach((t, ti) => {
    hourDates.forEach((hd, hi) => {
      hourNo++;
      const cid = t.classes[(ti + hi) % t.classes.length];
      hours.push({
        id: "h" + hourNo,
        teacherId: t.id,
        date: hd[0],
        hours: hd[1],
        classId: cid,
        subjectId: t.subjectId,
        type: hi % 4 === 0 ? "Heures supplémentaires" : "Cours",
        validated: hd[0] < "2026-12-01",
        note: "",
      });
    });
  });

  const announcements = [
    {
      id: "an1",
      title: "Rentrée du 2e trimestre : calendrier et consignes",
      category: "Communiqué",
      date: "2026-12-08",
      authorId: "u-director",
      pinned: true,
      audience: { scope: "public", roles: [], classes: [], users: [] },
      excerpt: "La rentrée du deuxième trimestre est fixée au lundi 12 janvier 2027. Retrouvez le calendrier des évaluations et les consignes pratiques.",
      body: "Chers parents, chers élèves,\n\nLa rentrée du deuxième trimestre est fixée au lundi 12 janvier 2027 à 7h30. Les cours reprendront selon l'emploi du temps habituel.\n\nLes bulletins du premier trimestre sont disponibles dans les espaces parents et élèves. Les rencontres parents-professeurs se tiendront les 21 et 22 janvier, sur rendez-vous.\n\nNous comptons sur la ponctualité et l'engagement de chacun pour cette nouvelle étape de l'année scolaire.\n\nLa Direction",
      seenBy: [],
    },
    {
      id: "an2",
      title: "Journée portes ouvertes 2026 : un bel élan collectif",
      category: "Actualité",
      date: "2026-12-03",
      authorId: "u-studies",
      pinned: false,
      audience: { scope: "public", roles: [], classes: [], users: [] },
      excerpt: "Ateliers scientifiques, expositions et rencontres avec les enseignants : retour sur une journée placée sous le signe du partage.",
      body: "La Journée portes ouvertes du 28 novembre a réuni plus de six cents visiteurs.\n\nLes élèves ont présenté leurs projets : robots du club informatique, expériences de chimie, exposition sur le patrimoine de la région et spectacle bilingue préparé par l'atelier théâtre.\n\nMerci aux enseignants, aux parents et à tous les élèves mobilisés. Ces moments de rencontre disent beaucoup de la vitalité de notre lycée.\n\nLa Direction des études",
      seenBy: [],
    },
    {
      id: "an3",
      title: "Résultats du premier trimestre disponibles en ligne",
      category: "Info",
      date: "2026-11-28",
      authorId: "u-studies",
      pinned: false,
      audience: { scope: "roles", roles: ["parent", "student"], classes: [], users: [] },
      excerpt: "Les bulletins du premier trimestre sont désormais consultables depuis votre espace personnel.",
      body: "Les conseils de classe se sont tenus du 23 au 26 novembre. Les bulletins sont désormais disponibles dans les espaces parents et élèves.\n\nNous invitons les familles à prendre connaissance des appréciations et à solliciter un rendez-vous avec le professeur principal en cas de besoin.\n\nLe secrétariat reste disponible pour toute question.",
      seenBy: [],
    },
    {
      id: "an4",
      title: "Tournoi inter-classes : les inscriptions sont ouvertes",
      category: "Actualité",
      date: "2026-11-20",
      authorId: "u-staff",
      pinned: false,
      audience: { scope: "public", roles: [], classes: [], users: [] },
      excerpt: "Football, basket et athlétisme : le tournoi annuel revient du 15 au 19 décembre. Formez vos équipes !",
      body: "Le tournoi inter-classes se déroulera du 15 au 19 décembre sur le plateau sportif.\n\nLes capitaines d'équipe sont invités à déposer leur liste auprès de la surveillance générale avant le 12 décembre. Chaque classe peut engager une équipe par discipline.\n\nLes matchs se jouent en fin d'après-midi, après les cours. Une belle occasion de vivre ensemble les valeurs du sport.",
      seenBy: [],
    },
    {
      id: "an5",
      title: "Réunion parents-professeurs du premier trimestre",
      category: "Communiqué",
      date: "2026-12-05",
      authorId: "u-studies",
      pinned: true,
      audience: { scope: "roles", roles: ["parent"], classes: [], users: [] },
      excerpt: "Rencontres individuelles avec les professeurs principaux les 21 et 22 janvier, de 14h à 17h30.",
      body: "Chers parents,\n\nLes rencontres parents-professeurs auront lieu les jeudi 21 et vendredi 22 janvier 2027, de 14h à 17h30, dans les salles de classe.\n\nUn planning de rendez-vous sera publié dans votre espace personnel la semaine précédente. Nous vous encourageons vivement à rencontrer le professeur principal de votre enfant.\n\nBien cordialement,\nLa Direction des études",
      seenBy: [],
    },
    {
      id: "an6",
      title: "Rappel : échéance de la deuxième tranche de scolarité",
      category: "Info",
      date: "2026-12-01",
      authorId: "u-director",
      pinned: false,
      audience: { scope: "roles", roles: ["parent"], classes: [], users: [] },
      excerpt: "La deuxième tranche de scolarité est attendue au plus tard le 15 janvier 2027. Le secrétariat vous accueille du lundi au vendredi.",
      body: "Chers parents,\n\nNous vous rappelons que la deuxième tranche de la scolarité est due le 15 janvier 2027. Les règlements peuvent être effectués au secrétariat, par Mobile Money ou par virement bancaire.\n\nUn reçu vous est systématiquement remis. Pour toute difficulté de paiement, nous vous invitons à prendre contact avec le secrétariat afin d'envisager un échelonnement.\n\nLa Direction",
      seenBy: [],
    },
    {
      id: "an7",
      title: "Semaine de la lecture : programme et animations",
      category: "Actualité",
      date: "2026-11-12",
      authorId: "u-t2",
      pinned: false,
      audience: { scope: "public", roles: [], classes: [], users: [] },
      excerpt: "Du 7 au 11 décembre, le CDI accueille lectures publiques, ateliers d'écriture et rencontres avec des auteurs.",
      body: "La semaine de la lecture se tiendra du 7 au 11 décembre au centre de documentation.\n\nAu programme : lectures à voix haute par les élèves de seconde, atelier de critique littéraire, rencontre avec une autrice jeunesse et exposition des carnets de lecture.\n\nToutes les classes sont invitées à participer, sur inscription auprès de leurs professeurs de français.",
      seenBy: [],
    },
    {
      id: "an8",
      title: "Conseil d'établissement — ordre du jour",
      category: "Communiqué",
      date: "2026-12-09",
      authorId: "u-director",
      pinned: false,
      audience: { scope: "roles", roles: ["teacher", "staff"], classes: [], users: [] },
      excerpt: "Le conseil d'établissement se réunira le 18 décembre à 15h en salle du conseil.",
      body: "Le conseil d'établissement se réunira le vendredi 18 décembre à 15h00 en salle du conseil.\n\nOrdre du jour : bilan du premier trimestre, préparation de la rentrée de janvier, suivi des projets pédagogiques et questions diverses.\n\nLa présence de tous les membres est attendue.",
      seenBy: [],
    },
  ];

  const convocations = [
    {
      id: "cv1", authorId: "u-studies", targetType: "users", roles: [], userIds: ["u-parent1"],
      motif: "Résultats scolaires", date: "2026-12-16", time: "10:00", place: "Bureau de la Directrice des études",
      studentId: "st1",
      message: "Madame, la présence de Julie au conseil de classe a été remarquée. Nous souhaiterions échanger avec vous sur son orientation et ses résultats du trimestre.",
      createdAt: "2026-12-09", ackBy: [],
    },
    {
      id: "cv2", authorId: "u-director", targetType: "roles", roles: ["teacher"], userIds: [],
      motif: "Réunion pédagogique", date: "2026-12-18", time: "15:00", place: "Salle du conseil",
      studentId: "",
      message: "Une réunion pédagogique de fin de trimestre est organisée pour préparer les conseils de classe et le bilan des progressions.",
      createdAt: "2026-12-04", ackBy: ["u-t2", "u-t4", "u-t6"],
    },
    {
      id: "cv3", authorId: "u-director", targetType: "users", roles: [], userIds: ["u-t2"],
      motif: "Entretien professionnel", date: "2026-12-15", time: "09:30", place: "Bureau du Directeur",
      studentId: "",
      message: "Un entretien de suivi de mi-année est prévu pour faire le point sur vos classes et vos projets pédagogiques.",
      createdAt: "2026-12-03", ackBy: ["u-t2"],
    },
    {
      id: "cv4", authorId: "u-secretary", targetType: "users", roles: [], userIds: ["u-parent4"],
      motif: "Suivi administratif", date: "2026-12-17", time: "14:30", place: "Secrétariat",
      studentId: "st5",
      message: "Nous vous prions de bien vouloir passer au secrétariat pour régulariser le dossier d'inscription de Yann et retirer son badge.",
      createdAt: "2026-12-10", ackBy: [],
    },
    {
      id: "cv5", authorId: "u-studies", targetType: "users", roles: [], userIds: ["u-student1"],
      motif: "Orientation", date: "2026-12-18", time: "11:00", place: "Bureau d'orientation",
      studentId: "st1",
      message: "Un entretien d'orientation est prévu afin de préparer vos vœux d'études supérieures et votre dossier de candidature.",
      createdAt: "2026-12-10", ackBy: [],
    },
  ];

  const messages = [
    {
      id: "msg1", fromId: "u-director", toIds: teachers.map((t) => t.id),
      subject: "Préparation des conseils de classe",
      body: "Chers collègues,\n\nLes conseils de classe du premier trimestre se tiendront du 21 au 23 décembre. Merci de saisir vos notes et appréciations avant le vendredi 18 décembre à 12h.\n\nLes progressions doivent également être à jour dans vos espaces.\n\nBien à vous,\nLa Direction",
      date: "2026-12-08T08:30:00", readBy: ["u-t2", "u-t3", "u-t4"],
    },
    {
      id: "msg2", fromId: "u-secretary", toIds: ["u-parent1"],
      subject: "Reçu de scolarité disponible au secrétariat",
      body: "Bonjour Madame Ngono,\n\nNous vous informons que le reçu de la première tranche de scolarité de Julie et David est disponible au secrétariat. Vous pouvez également le consulter dans votre espace, rubrique Situation financière.\n\nBien cordialement,\nLe secrétariat",
      date: "2026-12-06T11:15:00", readBy: [],
    },
    {
      id: "msg3", fromId: "u-studies", toIds: ["u-t1"],
      subject: "Suivi des progressions en Terminale C",
      body: "Bonjour Monsieur Mbarga,\n\nPouvez-vous mettre à jour la progression de vos classes de Terminale avant la fin de semaine ? Le conseil de classe approche et nous devons disposer d'une vision fiable du programme parcouru.\n\nMerci d'avance.",
      date: "2026-12-05T15:40:00", readBy: ["u-t1"],
    },
    {
      id: "msg4", fromId: "u-t3", toIds: ["u-parent1"],
      subject: "Progrès en anglais de Julie",
      body: "Bonjour Madame,\n\nJe tenais à vous informer des progrès remarquables de Julie en expression orale ce trimestre. Son implication en classe est excellente.\n\nBien cordialement,\nMme Ndiaye",
      date: "2026-11-26T17:10:00", readBy: [],
    },
  ];

  const audit = [
    { id: "a1", at: "2026-12-10T09:12:00", actorId: "u-secretary", action: "payment.create", details: "Paiement de 70 000 FCFA enregistré pour Bruno Owona (REC-2026-1049)." },
    { id: "a2", at: "2026-12-09T16:40:00", actorId: "u-director", action: "payment.cancel", details: "Annulation du paiement REC-2026-1041 — doublon signalé par le secrétariat." },
    { id: "a3", at: "2026-12-08T10:02:00", actorId: "u-admin", action: "user.update", details: "Permissions ajustées pour Hubert Nana (surveillance générale)." },
    { id: "a4", at: "2026-12-05T08:25:00", actorId: "u-studies", action: "announcement.publish", details: "Publication : Réunion parents-professeurs du premier trimestre." },
    { id: "a5", at: "2026-12-03T12:30:00", actorId: "u-director", action: "fee.update", details: "Frais de laboratoire confirmés pour les séries C et D." },
    { id: "a6", at: "2026-11-28T14:55:00", actorId: "u-studies", action: "announcement.publish", details: "Publication : Résultats du premier trimestre disponibles en ligne." },
  ];

  window.SEED_DB = {
    version: 1,
    school,
    classes,
    classSubjects,
    subjects,
    users,
    students,
    fees,
    payments,
    grades,
    timetable,
    progressions,
    hours,
    announcements,
    convocations,
    messages,
    audit,
  };
})();
