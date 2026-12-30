/* Vues gestion : communication, paiements, frais, élèves, utilisateurs, paramètres, audit, rapports. */
(function () {
  "use strict";

  const V = window.Views;
  const W = window.Widgets;
  const tone = (n) => window.Widgets.toneForName(n);

  function denied(title, msg) {
    return UI.pageHead(title || "Accès restreint") + UI.empty("lock", "Accès non autorisé", msg || "Cette fonctionnalité n'est pas disponible pour votre profil.", '<a class="btn btn-outline" href="#/app">Retour au tableau de bord</a>');
  }
  function can(user, perm) { return Store.can(user, perm); }

  /* ============================ Communication ============================ */
  V.communication = function (user) {
    const tab = App.state.tabs.communication || "messages";
    const tabs = [
      { key: "messages", label: "Messagerie", icon: "mail", count: Store.notifications(user).messages || 0 },
      { key: "convocations", label: "Convocations", icon: "calendarCheck", count: Store.notifications(user).convocations || 0 },
      { key: "announcements", label: "Annonces", icon: "megaphone", count: 0 },
    ];
    return (
      UI.pageHead("Communication", "Messages, convocations et annonces de l'établissement.",
        (can(user, "messages.send") ? '<button class="btn btn-primary btn-sm" type="button" data-act="openMessageForm">' + Icon("send", 16) + " Nouveau message</button>" : "") +
        (can(user, "convocations.create") ? '<button class="btn btn-outline btn-sm" type="button" data-act="openConvocationForm">' + Icon("calendarCheck", 16) + " Nouvelle convocation</button>" : "")) +
      UI.tabs(tabs, tab, "communication") +
      '<div data-panel-group="communication">' +
      '<div data-panel="messages" class="' + (tab === "messages" ? "active" : "") + '">' + messagesPanel(user) + "</div>" +
      '<div data-panel="convocations" class="' + (tab === "convocations" ? "active" : "") + '">' + convocationsPanel(user) + "</div>" +
      '<div data-panel="announcements" class="' + (tab === "announcements" ? "active" : "") + '">' + announcementsPanel(user) + "</div>" +
      "</div>"
    );
  };

  function messagesPanel(user) {
    const inbox = Store.conversationsFor(user);
    const sent = Store.sentMessages(user);
    return (
      '<div class="grid cols-2">' +
      '<section class="card">' + UI.cardHead("Boîte de réception", inbox.some((m) => !(m.readBy || []).includes(user.id)) ? '<button class="btn btn-sm btn-ghost" type="button" data-act="markAllRead">Tout marquer lu</button>' : "") +
      '<div class="message-list">' + (inbox.length ? inbox.map((m) => {
        const unread = !(m.readBy || []).includes(user.id);
        return '<article class="message-item' + (unread ? " unread" : "") + '">' +
          '<div class="message-head"><span class="avatar avatar-sm av-' + tone(Store.userName(m.fromId)) + '">' + Fmt.initials(Store.userName(m.fromId)) + "</span>" +
          "<strong>" + Fmt.esc(Store.userName(m.fromId)) + "</strong><span class=\"message-date\">" + Fmt.dateTime(m.date) + "</span></div>" +
          '<div class="message-sub">' + (unread ? '<span class="dot-unread" style="margin-right:6px"></span>' : "") + Fmt.esc(m.subject) + "</div>" +
          '<div class="message-preview">' + Fmt.esc(m.body) + "</div>" +
          '<div class="message-actions"><button class="btn btn-sm btn-soft" type="button" data-act="openMessage" data-id="' + m.id + '">Lire</button>' +
          (can(user, "messages.send") ? '<button class="btn btn-sm btn-ghost" type="button" data-act="replyMessage" data-id="' + m.id + '">Répondre</button>' : "") + "</div></article>";
      }).join("") : UI.empty("mail", "Aucun message reçu", "Les messages qui vous sont adressés apparaîtront ici.")) + "</div></section>" +
      '<section class="card">' + UI.cardHead("Messages envoyés") +
      '<div class="message-list">' + (sent.length ? sent.slice().reverse().map((m) =>
        '<article class="message-item"><div class="message-head"><strong>À : ' + Fmt.esc((m.toIds || []).slice(0,3).map((id) => Store.userName(id)).join(", ")) + ((m.toIds||[]).length>3 ? " +" + ((m.toIds.length-3)) : "") + '</strong><span class="message-date">' + Fmt.dateTime(m.date) + "</span></div>" +
        '<div class="message-sub">' + Fmt.esc(m.subject) + '</div><div class="message-preview">' + Fmt.esc(m.body) + "</div></article>"
      ).join("") : UI.empty("send", "Aucun message envoyé", "Vos messages envoyés seront conservés ici.")) + "</div></section></div>"
    );
  }

  function convocationsPanel(user) {
    const received = Store.convocationsFor(user);
    const sent = Store.sentConvocations(user);
    return (
      '<div class="grid cols-2">' +
      '<section class="card">' + UI.cardHead("Convocations reçues") +
      '<div class="message-list">' + (received.length ? received.map((c) => {
        const unread = !(c.ackBy || []).includes(user.id);
        const st = c.studentId ? Store.student(c.studentId) : null;
        return '<article class="message-item' + (unread ? " unread" : "") + '"><div class="message-head"><span class="tone-blue" style="width:30px;height:30px;border-radius:8px;display:grid;place-items:center">' + Icon("calendarCheck", 15) + "</span>" +
          "<strong>" + Fmt.esc(c.motif) + "</strong>" + (unread ? UI.badge("Nouveau", "red") : UI.badge("Pris en compte", "green")) + "</div>" +
          '<div class="message-preview">' + Fmt.date(c.date, "long") + " · " + Fmt.esc(c.time) + " · " + Fmt.esc(c.place) + (st ? " · " + Fmt.esc(Store.studentName(st)) : "") + "</div>" +
          '<div class="message-actions"><button class="btn btn-sm btn-soft" type="button" data-act="readConvocation" data-id="' + c.id + '">Voir le détail</button></div></article>';
      }).join("") : UI.empty("calendarCheck", "Aucune convocation", "Les convocations qui vous concernent apparaîtront ici.")) + "</div></section>" +
      '<section class="card">' + UI.cardHead("Convocations envoyées", can(user, "convocations.create") ? '<button class="btn btn-sm btn-primary" type="button" data-act="openConvocationForm">' + Icon("plus", 14) + " Nouvelle</button>" : "") +
      '<div class="message-list">' + (sent.length ? sent.map((c) =>
        '<article class="message-item"><div class="message-head"><strong>' + Fmt.esc(c.motif) + '</strong><span class="message-date">' + Fmt.date(c.date) + "</span></div>" +
        '<div class="message-preview">À : ' + Fmt.esc(Store.convocationTargetLabel(c)) + " · " + Fmt.esc(c.place) + " · " + Fmt.esc(c.time) + "</div>" +
        '<div class="message-actions"><span class="tiny muted">' + (c.ackBy || []).length + " accusé(s) de réception</span></div></article>"
      ).join("") : UI.empty("send", "Aucune convocation envoyée", "Les convocations que vous envoyez seront listées ici.")) + "</div></section></div>"
    );
  }

  function announcementsPanel(user) {
    const list = Store.announcementsFor(user);
    return '<div class="card">' + UI.cardHead("Annonces visibles", can(user, "announcements.publish") ? '<button class="btn btn-sm btn-primary" type="button" data-act="openAnnouncementForm">' + Icon("plus", 14) + " Publier</button>" : "") +
      (list.length ? list.slice(0,8).map((a) => '<div class="list-line"><div class="meta"><strong>' + Fmt.esc(a.title) + "</strong><span>" + Fmt.esc(a.category) + " · " + Fmt.date(a.date) + " · " + Fmt.esc(Store.audienceLabel(a)) + "</span></div>" +
        '<button class="btn btn-sm btn-soft" type="button" data-act="readAnnouncement" data-id="' + a.id + '">Lire</button></div>').join("") : UI.empty("megaphone", "Aucune annonce")) + "</div>";
  }

  /* ============================== Paiements ============================== */
  V.payments = function (user) {
    if (!can(user, "payments.view")) return denied("Paiements");
    const list = Util.sortBy(Store.payments(), "date", "desc");
    const classes = Store.classes();
    const classFilter = App.state.payClass || "";
    const statusFilter = App.state.payStatus || "";
    const filtered = list.filter((p) => {
      const st = Store.student(p.studentId);
      if (classFilter && (!st || st.classId !== classFilter)) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      return true;
    });
    const overview = Store.financeOverview();
    const readOnly = !can(user, "payments.record") && !can(user, "payments.cancel");
    return (
      UI.pageHead("Paiements", readOnly ? "Consultation des paiements (lecture seule pour l'administrateur)." : "Enregistrez les encaissements et suivez les reçus.",
        (can(user, "payments.record") ? '<button class="btn btn-primary btn-sm" type="button" data-act="openPayment">' + Icon("plus", 16) + " Enregistrer un paiement</button>" : "") +
        '<button class="btn btn-outline btn-sm" type="button" data-act="exportPayments">' + Icon("download", 16) + " Exporter CSV</button>") +
      (readOnly ? '<div class="alert alert-warn">' + Icon("lock", 17) + "<div>L'administrateur peut consulter les paiements mais ne peut ni les enregistrer, ni les modifier, ni les annuler.</div></div>" : "") +
      '<div class="stat-grid">' +
      UI.stat({ label: "Total encaissé", value: Fmt.money(overview.paid), sub: "Paiements validés", icon: "wallet", tone: "green" }) +
      UI.stat({ label: "Aujourd'hui", value: Fmt.money(overview.todayTotal), sub: "Encaissements du jour", icon: "calendarCheck", tone: "blue" }) +
      UI.stat({ label: "Ce mois", value: Fmt.money(overview.monthTotal), sub: Fmt.monthLabel(Fmt.monthKey(new Date())), icon: "chart", tone: "primary" }) +
      UI.stat({ label: "Solde global", value: Fmt.money(overview.balance), sub: "Reste à recouvrer", icon: "alert", tone: "accent" }) +
      "</div>" +
      '<div class="card table-card mt-24">' +
      '<div class="card-head" style="padding:18px 22px 0"><div><h2>Registre des paiements</h2><p class="card-sub">' + filtered.length + ' paiement(s) affiché(s)</p></div>' +
      '<div class="card-actions"><select class="input" style="width:auto;min-width:150px" data-act="payFilter" data-key="payClass"><option value="">Toutes les classes</option>' + classes.map((c) => '<option value="' + c.id + '"' + (c.id===classFilter?" selected":"") + ">" + Fmt.esc(c.name) + "</option>").join("") + '</select>' +
      '<select class="input" style="width:auto;min-width:140px" data-act="payFilter" data-key="payStatus"><option value="">Tous les statuts</option><option value="valid"' + (statusFilter==="valid"?" selected":"") + '>Validés</option><option value="cancelled"' + (statusFilter==="cancelled"?" selected":"") + '>Annulés</option></select></div></div>' +
      UI.table(["Élève", "Libellé / Référence", "Montant", "Mode", "Statut", "Actions"], filtered.map((p) => {
        const st = Store.student(p.studentId);
        return "<tr>" +
          "<td>" + (st ? W.studentCell(st, Fmt.date(p.date)) : "Élève inconnu") + "</td>" +
          "<td><div class=\"small strong\">" + Fmt.esc(p.label) + "</div><div class=\"tiny muted\">" + Fmt.esc(p.reference) + " · " + Fmt.esc(Store.userName(p.recordedBy)) + "</div></td>" +
          '<td class="num"><strong>' + Fmt.money(p.amount) + "</strong></td>" +
          "<td>" + Fmt.esc(p.method) + "</td>" +
          "<td>" + (p.status === "cancelled" ? UI.badge("Annulé", "red") : UI.badge("Validé", "green")) + (p.cancelReason ? '<div class="tiny muted" style="margin-top:4px">' + Fmt.esc(p.cancelReason) + "</div>" : "") + "</td>" +
          '<td class="actions"><button class="icon-btn" type="button" data-act="showReceipt" data-id="' + p.id + '" title="Reçu">' + Icon("receipt", 17) + "</button>" +
          (can(user, "payments.cancel") && p.status !== "cancelled" ? '<button class="icon-btn danger" type="button" data-act="askCancelPayment" data-id="' + p.id + '" title="Annuler le paiement">' + Icon("xCircle", 17) + "</button>" : "") +
          "</td></tr>";
      }), { empty: "Aucun paiement ne correspond à ce filtre." }) + "</div>"
    );
  };

  App.act("payFilter", function (el) { App.state[el.dataset.key] = el.value; App.refresh(); });

  App.act("openPayment", function (el) {
    const user = Store.currentUser();
    if (!can(user, "payments.record")) return UI.toast("Vous n'êtes pas autorisé à enregistrer un paiement.", "error");
    const students = Util.sortBy(Store.students(), (s) => Store.className(s.classId) + " " + s.lastName);
    const fees = Store.fees();
    const preStudent = el.dataset.student || "";
    const body = '<form id="paymentForm"><div class="form-grid">' +
      UI.field({ label: "Élève", name: "studentId", type: "select", required: true, value: preStudent, options: students.map((s) => ({ value: s.id, label: Store.studentName(s) + " — " + Store.className(s.classId) })), placeholder: "Sélectionner un élève" }) +
      UI.field({ label: "Frais concerné", name: "feeId", type: "select", options: [{ value: "", label: "Autre paiement / libre" }].concat(fees.map((f) => ({ value: f.id, label: f.label + " (" + Fmt.money(f.amount, false) + " F)" }))) }) +
      UI.field({ label: "Libellé", name: "label", placeholder: "Ex : Scolarité 1ère tranche", required: true }) +
      UI.field({ label: "Montant (FCFA)", name: "amount", type: "number", required: true, attrs: 'min="1" step="1"' }) +
      UI.field({ label: "Mode de paiement", name: "method", type: "select", options: ["Espèces", "Mobile Money", "Virement", "Chèque"] }) +
      UI.field({ label: "Date", name: "date", type: "date", value: Fmt.todayISO(), required: true }) +
      '</div>' + UI.field({ label: "Note (facultatif)", name: "note", placeholder: "Référence opérateur, observation..." }) +
      '<div class="hint">Le reçu sera généré automatiquement.</div></form>';
    UI.modal({
      title: "Enregistrer un paiement",
      sub: "Le paiement sera rattaché à l'élève et comptabilisé dans les statistiques.",
      body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="savePayment">Enregistrer le paiement</button>',
      onMount(root) {
        const feeSel = root.querySelector('[name="feeId"]');
        const label = root.querySelector('[name="label"]');
        const amount = root.querySelector('[name="amount"]');
        feeSel.addEventListener("change", () => {
          const fee = Store.fee(feeSel.value);
          if (fee) { label.value = fee.label; amount.value = fee.amount; }
        });
      }
    });
  });

  App.act("savePayment", function () {
    const user = Store.currentUser();
    if (!can(user, "payments.record")) return UI.toast("Action non autorisée.", "error");
    const form = document.getElementById("paymentForm");
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.studentId) return UI.toast("Sélectionnez un élève.", "error");
    if (!data.label) return UI.toast("Le libellé est obligatoire.", "error");
    if (!data.amount || Number(data.amount) <= 0) return UI.toast("Montant invalide.", "error");
    const res = Store.createPayment(data, user.id);
    if (!res.ok) return UI.toast(res.error, "error");
    UI.closeModal();
    UI.toast("Paiement enregistré — " + res.payment.reference + ".");
    App.refresh();
  });

  App.act("askCancelPayment", function (el) {
    const user = Store.currentUser();
    if (!can(user, "payments.cancel")) return UI.toast("Seul le Directeur peut annuler un paiement.", "error");
    const p = Store.payments().find((x) => x.id === el.dataset.id);
    if (!p) return;
    const st = Store.student(p.studentId);
    UI.confirm({
      title: "Annuler ce paiement",
      danger: true,
      confirmLabel: "Annuler le paiement",
      text: "Vous êtes sur le point d'annuler le paiement " + p.reference + " de " + Fmt.money(p.amount) + " pour " + (st ? Store.studentName(st) : "cet élève") + ". Cette action restera tracée dans le journal d'audit.",
      extra: '<div class="field mt-16"><label class="label">Motif d\'annulation <span class="req">*</span></label><textarea class="input textarea" id="confirmExtra" rows="3" placeholder="Expliquez la raison de l\'annulation..."></textarea></div>',
      onConfirm: function (reason) {
        const res = Store.cancelPayment(p.id, reason, Store.currentUser().id);
        if (!res.ok) return UI.toast(res.error, "error");
        UI.closeModal();
        UI.toast("Paiement annulé.");
        App.refresh();
      }
    });
  });

  App.act("showReceipt", function (el) {
    const p = Store.payments().find((x) => x.id === el.dataset.id);
    if (!p) return;
    const st = Store.student(p.studentId);
    const school = Store.school();
    UI.modal({
      title: "Reçu de paiement",
      sub: p.reference,
      body:
        '<div class="soft-card"><div class="flex-between mb-16"><div><div class="eyebrow">Lycée Les Palmiers</div><div class="strong">' + Fmt.esc(school.name) + '</div><div class="tiny muted">' + Fmt.esc(school.address) + '</div></div>' +
        (p.status === "cancelled" ? UI.badge("Annulé", "red") : UI.badge("Validé", "green")) + '</div>' +
        '<dl class="kv-list">' +
        '<div class="kv"><dt>Référence</dt><dd>' + Fmt.esc(p.reference) + '</dd></div>' +
        '<div class="kv"><dt>Date</dt><dd>' + Fmt.date(p.date, "long") + '</dd></div>' +
        '<div class="kv"><dt>Élève</dt><dd>' + (st ? Fmt.esc(Store.studentName(st)) + ' · ' + Fmt.esc(Store.className(st.classId)) : "—") + '</dd></div>' +
        '<div class="kv"><dt>Motif</dt><dd>' + Fmt.esc(p.label) + '</dd></div>' +
        '<div class="kv"><dt>Mode</dt><dd>' + Fmt.esc(p.method) + '</dd></div>' +
        '<div class="kv"><dt>Enregistré par</dt><dd>' + Fmt.esc(Store.userName(p.recordedBy)) + '</dd></div>' +
        '<div class="kv"><dt>Montant</dt><dd style="font-size:18px;color:var(--primary-dark)">' + Fmt.money(p.amount) + '</dd></div>' +
        (p.status === "cancelled" ? '<div class="kv"><dt>Motif d\'annulation</dt><dd style="color:var(--red)">' + Fmt.esc(p.cancelReason) + '</dd></div>' : '') +
        '</dl></div>',
      footer: '<button class="btn btn-outline" type="button" data-act="printPage">' + Icon("print", 16) + ' Imprimer</button><button class="btn btn-primary" type="button" data-act="closeModal">Fermer</button>'
    });
  });

  App.act("exportPayments", function () {
    const rows = Util.sortBy(Store.payments(), "date", "desc").map((p) => {
      const st = Store.student(p.studentId);
      return [p.date, p.reference, st ? Store.studentName(st) : "", st ? Store.className(st.classId) : "", p.label, p.amount, p.method, p.status === "cancelled" ? "Annulé" : "Validé", Store.userName(p.recordedBy), p.cancelReason || ""];
    });
    Util.downloadCSV("paiements-lycee-les-palmiers.csv", ["Date", "Référence", "Élève", "Classe", "Libellé", "Montant", "Mode", "Statut", "Enregistré par", "Motif annulation"], rows);
    UI.toast("Export CSV téléchargé.");
  });

  /* ============================== Frais ================================== */
  V.fees = function (user) {
    if (!can(user, "fees.manage") && !can(user, "finance.view")) return denied("Frais de scolarité");
    const fees = Store.fees();
    return (
      UI.pageHead("Frais de scolarité", "Configurez les frais d'inscription, de scolarité et les frais annexes.",
        can(user, "fees.manage") ? '<button class="btn btn-primary btn-sm" type="button" data-act="openFeeForm">' + Icon("plus", 16) + " Ajouter un frais</button>" : "") +
      (!can(user, "fees.manage") ? '<div class="alert alert-warn">' + Icon("lock", 17) + "<div>Seuls le Directeur et les profils autorisés peuvent modifier les frais de scolarité.</div></div>" : "") +
      '<div class="card table-card">' + UI.cardHead("Catalogue des frais", '<span class="small muted">' + fees.length + ' frais configurés</span>') +
      UI.table(["Libellé", "Type", "Montant", "Cible", "Échéance", "Obligatoire", "Actions"], fees.map((f) =>
        "<tr><td><strong>" + Fmt.esc(f.label) + "</strong></td><td>" + Fmt.esc(f.type) + "</td><td class=\"num\">" + Fmt.money(f.amount) + "</td>" +
        "<td class=\"small\">" + (f.target === "all" ? "Toutes les classes" : (f.classes || []).map((id) => Store.className(id)).join(", ")) + "</td>" +
        "<td>" + Fmt.date(f.due) + "</td><td>" + (f.mandatory ? UI.badge("Oui", "green") : UI.badge("Optionnel", "neutral")) + "</td>" +
        '<td class="actions">' + (can(user, "fees.manage") ? '<button class="icon-btn" type="button" data-act="openFeeForm" data-id="' + f.id + '" title="Modifier">' + Icon("edit", 16) + '</button><button class="icon-btn danger" type="button" data-act="deleteFee" data-id="' + f.id + '" title="Supprimer">' + Icon("trash", 16) + '</button>' : '<span class="tiny muted">Lecture</span>') + "</td></tr>"
      )) + "</div>"
    );
  };

  App.act("openFeeForm", function (el) {
    const user = Store.currentUser();
    if (!can(user, "fees.manage")) return UI.toast("Action non autorisée.", "error");
    const fee = el.dataset.id ? Store.fee(el.dataset.id) : null;
    const classes = Store.classes();
    const body = '<form id="feeForm"><div class="form-grid">' +
      UI.field({ label: "Libellé", name: "label", value: fee ? fee.label : "", required: true, cls: "full" }) +
      UI.field({ label: "Montant (FCFA)", name: "amount", type: "number", value: fee ? fee.amount : "", required: true, attrs: 'min="0"' }) +
      UI.field({ label: "Type", name: "type", type: "select", value: fee ? fee.type : "Scolarité", options: ["Inscription", "Scolarité", "Autre"] }) +
      UI.field({ label: "Échéance", name: "due", type: "date", value: fee ? fee.due : "" }) +
      UI.field({ label: "Cible", name: "target", type: "select", value: fee ? fee.target : "all", options: [{ value: "all", label: "Toutes les classes" }, { value: "classes", label: "Classes spécifiques" }] }) +
      '</div>' +
      UI.field({ label: "Classes (IDs séparés par virgule si cible spécifique)", name: "classes", value: fee && fee.classes ? fee.classes.join(", ") : "", placeholder: "c4, c6, c7", hint: "Classes disponibles : " + classes.map((c) => c.id + "=" + c.name).join(", ") }) +
      '<label class="check-line"><input type="checkbox" name="mandatory" ' + (!fee || fee.mandatory ? "checked" : "") + '> <span>Frais obligatoire</span></label>' +
      '</form>';
    UI.modal({
      title: fee ? "Modifier le frais" : "Ajouter un frais",
      body,
      footer: '<button class="btn btn-ghost" type="button" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="button" data-act="saveFee" data-id="' + (fee ? fee.id : "") + '">Enregistrer</button>'
    });
  });

  App.act("saveFee", function (el) {
    const user = Store.currentUser();
    if (!can(user, "fees.manage")) return UI.toast("Action non autorisée.", "error");
    const form = document.getElementById("feeForm");
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.label || !data.amount) return UI.toast("Libellé et montant sont obligatoires.", "error");
    const patch = {
      label: data.label.trim(), amount: Number(data.amount), type: data.type, due: data.due || "",
      target: data.target, classes: data.classes ? data.classes.split(",").map((s) => s.trim()).filter(Boolean) : [],
      mandatory: !!data.mandatory,
    };
    const res = el.dataset.id ? Store.updateFee(el.dataset.id, patch, user.id) : Store.addFee(patch, user.id);
    if (!res.ok) return UI.toast(res.error, "error");
    UI.closeModal();
    UI.toast("Frais enregistré.");
    App.refresh();
  });

  App.act("deleteFee", function (el) {
    const user = Store.currentUser();
    if (!can(user, "fees.manage")) return UI.toast("Action non autorisée.", "error");
    const fee = Store.fee(el.dataset.id);
    if (!fee) return;
    UI.confirm({ title: "Supprimer le frais", text: "Supprimer « " + fee.label + " » ? Les paiements déjà enregistrés resteront dans l'historique.", danger: true, confirmLabel: "Supprimer", onConfirm: function () {
      Store.deleteFee(fee.id, user.id); UI.closeModal(); UI.toast("Frais supprimé."); App.refresh();
    }});
  });
})();