/* Composants d'interface réutilisables et registre d'actions. */
(function () {
  "use strict";

  const App = (window.App = window.App || {});
  App.views = window.Views = window.Views || App.views || {};
  App.actions = App.actions || {};
  App.forms = App.forms || {};
  App.state = App.state || { tabs: {}, route: null, params: [] };
  App.act = function (name, fn) { App.actions[name] = fn; };
  App.form = function (name, fn) { App.forms[name] = fn; };
  App.go = function (hash) { location.hash = hash; };
  App.refresh = App.refresh || function () {};

  const AVATAR_TONES = 6;

  function toneFor(str) {
    let h = 0;
    String(str || "").split("").forEach((c) => { h = (h * 31 + c.charCodeAt(0)) % 997; });
    return h % AVATAR_TONES;
  }

  const UI = {
    icon: (name, size, cls) => Icon(name, size, cls),
    esc: Fmt.esc,

    avatar(name, opts) {
      const o = opts || {};
      const size = o.size || "md";
      const label = o.initials || Fmt.initials(name);
      const photo = o.photo || "";
      const cls = "avatar avatar-" + size + " av-" + toneFor(name) + (o.square ? " avatar-square" : "") + (photo ? " has-photo" : "");
      if (photo) {
        return '<span class="' + cls + '" title="' + Fmt.esc(name || "") + '"><img src="' + Fmt.esc(photo) + '" alt="' + Fmt.esc(name || "") + '"></span>';
      }
      return '<span class="' + cls + '" title="' + Fmt.esc(name || "") + '">' + Fmt.esc(label) + "</span>";
    },

    userAvatar(user, opts) {
      const o = Object.assign({}, opts || {});
      if (user && user.photo) o.photo = user.photo;
      return UI.avatar(user ? user.name : "?", o);
    },

    studentAvatar(student, opts) {
      const o = Object.assign({}, opts || {});
      if (student && student.photo) o.photo = student.photo;
      return UI.avatar(student ? (student.firstName + " " + student.lastName) : "?", o);
    },

    badge(text, tone) {
      return '<span class="badge badge-' + (tone || "neutral") + '">' + text + "</span>";
    },

    roleBadge(role) {
      const tones = { admin: "purple", director: "accent", studies: "blue", secretary: "green", teacher: "primary", parent: "warm", student: "blue", staff: "neutral" };
      return '<span class="badge badge-' + (tones[role] || "neutral") + '">' + Store.roleLabel(role) + "</span>";
    },

    statusBadge(status) {
      const map = {
        valid: ["Validé", "green"], cancelled: ["Annulé", "red"], "En attente": ["En attente", "accent"],
        Inscrit: ["Inscrit", "green"], Archivé: ["Archivé", "neutral"], done: ["Terminé", "green"],
        progress: ["En cours", "accent"], pending: ["À venir", "neutral"], validated: ["Validé", "green"],
        "En cours": ["En cours", "blue"], Payé: ["Payé", "green"], "Non payé": ["Non payé", "red"],
      };
      const item = map[status] || [status, "neutral"];
      return UI.badge(item[0], item[1]);
    },

    stat(opts) {
      return (
        '<div class="stat">' +
        '<div class="stat-top"><span class="stat-label">' + opts.label + "</span>" +
        (opts.icon ? '<span class="stat-icon tone-' + (opts.tone || "primary") + '">' + Icon(opts.icon, 20) + "</span>" : "") +
        "</div>" +
        '<div class="stat-value">' + opts.value + "</div>" +
        (opts.sub ? '<div class="stat-sub">' + opts.sub + "</div>" : "") +
        "</div>"
      );
    },

    pageHead(title, subtitle, actions, eyebrow) {
      return (
        '<div class="page-head">' +
        "<div>" +
        (eyebrow ? '<div class="eyebrow">' + eyebrow + "</div>" : "") +
        "<h1>" + title + "</h1>" +
        (subtitle ? '<p class="page-sub">' + subtitle + "</p>" : "") +
        "</div>" +
        (actions ? '<div class="page-actions">' + actions + "</div>" : "") +
        "</div>"
      );
    },

    card(content, cls) {
      return '<section class="card ' + (cls || "") + '">' + content + "</section>";
    },

    cardHead(title, actions, sub) {
      return (
        '<div class="card-head"><div><h2>' + title + "</h2>" + (sub ? '<p class="card-sub">' + sub + "</p>" : "") + "</div>" +
        (actions ? '<div class="card-actions">' + actions + "</div>" : "") + "</div>"
      );
    },

    table(head, rows, opts) {
      const o = opts || {};
      const empty =
        '<tr><td colspan="' + head.length + '" class="table-empty">' +
        (o.empty || "Aucune donnée à afficher pour le moment.") + "</td></tr>";
      return (
        '<div class="table-wrap"><table class="table ' + (o.cls || "") + '">' +
        "<thead><tr>" + head.map((h) => "<th>" + h + "</th>").join("") + "</tr></thead>" +
        "<tbody>" + (rows && rows.length ? rows.join("") : empty) + "</tbody></table></div>"
      );
    },

    empty(icon, title, text, action) {
      return (
        '<div class="empty">' + Icon(icon || "info", 34) +
        "<h3>" + title + "</h3>" + (text ? "<p>" + text + "</p>" : "") + (action || "") + "</div>"
      );
    },

    progress(value, tone, small) {
      const v = Math.max(0, Math.min(100, Number(value) || 0));
      return (
        '<div class="progress ' + (small ? "progress-sm" : "") + '">' +
        '<span class="progress-fill tone-bg-' + (tone || "primary") + '" style="width:' + v + '%"></span></div>'
      );
    },

    field(opts) {
      const id = opts.id || "fld_" + Math.random().toString(36).slice(2, 8);
      let input = "";
      if (opts.type === "select") {
        input = '<select class="input" id="' + id + '" name="' + opts.name + '" ' + (opts.attrs || "") + ">" +
          (opts.placeholder ? '<option value="">' + opts.placeholder + "</option>" : "") +
          (opts.options || []).map((o) => {
            const val = typeof o === "string" ? o : o.value;
            const lab = typeof o === "string" ? o : o.label;
            return '<option value="' + Fmt.esc(val) + '"' + (String(opts.value) === String(val) ? " selected" : "") + ">" + Fmt.esc(lab) + "</option>";
          }).join("") +
          "</select>";
      } else if (opts.type === "textarea") {
        input = '<textarea class="input textarea" id="' + id + '" name="' + opts.name + '" rows="' + (opts.rows || 4) + '" placeholder="' +
          Fmt.esc(opts.placeholder || "") + '" ' + (opts.attrs || "") + ">" + Fmt.esc(opts.value || "") + "</textarea>";
      } else if (opts.type === "checkbox") {
        return '<label class="check-line"><input type="checkbox" name="' + opts.name + '" ' + (opts.checked ? "checked" : "") + " " + (opts.attrs || "") + "> <span>" + (opts.label || "") + "</span></label>";
      } else {
        input = '<input class="input" id="' + id + '" type="' + (opts.type || "text") + '" name="' + opts.name + '" value="' +
          Fmt.esc(opts.value === undefined || opts.value === null ? "" : opts.value) + '" placeholder="' + Fmt.esc(opts.placeholder || "") +
          '" ' + (opts.required ? "required" : "") + " " + (opts.attrs || "") + ">";
      }
      return (
        '<div class="field ' + (opts.cls || "") + '">' +
        (opts.label ? '<label class="label" for="' + id + '">' + opts.label + (opts.required ? ' <span class="req">*</span>' : "") + "</label>" : "") +
        input + (opts.hint ? '<div class="hint">' + opts.hint + "</div>" : "") + "</div>"
      );
    },

    options(list, selected, placeholder) {
      return (placeholder ? '<option value="">' + placeholder + "</option>" : "") +
        (list || []).map((o) => {
          const val = o.value !== undefined ? o.value : o;
          const lab = o.label !== undefined ? o.label : o;
          return '<option value="' + Fmt.esc(val) + '"' + (String(selected) === String(val) ? " selected" : "") + ">" + Fmt.esc(lab) + "</option>";
        }).join("");
    },

    tabs(items, activeKey, group) {
      return (
        '<div class="tabs" data-tabs="' + (group || "main") + '">' +
        items.map((it) =>
          '<button type="button" class="tab' + (it.key === activeKey ? " active" : "") + '" data-tab="' + it.key + '">' +
          (it.icon ? Icon(it.icon, 17) : "") + "<span>" + it.label + "</span>" +
          (it.count ? '<span class="tab-count">' + it.count + "</span>" : "") + "</button>"
        ).join("") +
        "</div>"
      );
    },

    modal(opts) {
      const root = document.getElementById("modal-root");
      root.innerHTML =
        '<div class="modal-backdrop" data-backdrop>' +
        '<div class="modal ' + (opts.wide ? "modal-lg" : "") + '" role="dialog" aria-modal="true" aria-label="' + Fmt.esc(opts.title || "Dialogue") + '">' +
        '<div class="modal-head"><div><h2>' + (opts.title || "") + "</h2>" +
        (opts.sub ? '<p class="modal-sub">' + opts.sub + "</p>" : "") + "</div>" +
        '<button type="button" class="icon-btn" data-act="closeModal" aria-label="Fermer">' + Icon("x", 20) + "</button></div>" +
        '<div class="modal-body">' + (opts.body || "") + "</div>" +
        (opts.footer ? '<div class="modal-foot">' + opts.footer + "</div>" : "") +
        "</div></div>";
      document.body.classList.add("modal-open");
      const backdrop = root.querySelector("[data-backdrop]");
      backdrop.addEventListener("mousedown", (e) => { if (e.target === backdrop) UI.closeModal(); });
      if (opts.onMount) opts.onMount(root);
    },

    closeModal() {
      const root = document.getElementById("modal-root");
      root.innerHTML = "";
      document.body.classList.remove("modal-open");
    },

    confirm(opts) {
      UI.modal({
        title: opts.title || "Confirmation",
        body: '<p class="confirm-text">' + opts.text + "</p>" +
          (opts.extra || ""),
        footer:
          '<button type="button" class="btn btn-ghost" data-act="closeModal">Annuler</button>' +
          '<button type="button" class="btn ' + (opts.danger ? "btn-danger" : "btn-primary") + '" data-act="confirmYes">' +
          (opts.confirmLabel || "Confirmer") + "</button>",
        onMount(root) {
          root.querySelector('[data-act="confirmYes"]').addEventListener("click", () => {
            const extraEl = root.querySelector("#confirmExtra");
            if (opts.onConfirm) opts.onConfirm(extraEl ? extraEl.value : null);
          });
        },
      });
    },

    toast(message, tone) {
      const root = document.getElementById("toast-root");
      const t = document.createElement("div");
      t.className = "toast toast-" + (tone || "success");
      const icons = { success: "checkCircle", error: "xCircle", warn: "alert", info: "info" };
      t.innerHTML = Icon(icons[tone || "success"], 19) + "<span>" + Fmt.esc(message) + "</span>";
      root.appendChild(t);
      setTimeout(() => { t.classList.add("toast-out"); setTimeout(() => t.remove(), 300); }, 4200);
    },

    print() {
      window.print();
    },

    filterHint(text) {
      return '<div class="filter-row"><div class="search-box">' + Icon("search", 17) +
        '<input class="input" type="search" placeholder="' + (text || "Rechercher...") + '" data-filter="#filterable-rows tr" aria-label="Rechercher"></div></div>';
    },

    loadingLabel(text) {
      return '<span class="muted">' + text + "</span>";
    },
  };

  window.UI = UI;

  /* Ouvre/ferme un modal via le registre global. */
  App.act("closeModal", () => UI.closeModal());

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") UI.closeModal();
  });

  document.addEventListener("input", (e) => {
    const input = e.target.closest("[data-filter]");
    if (!input) return;
    const q = input.value.toLowerCase().trim();
    document.querySelectorAll(input.dataset.filter).forEach((row) => {
      row.hidden = !!q && !row.textContent.toLowerCase().includes(q);
    });
  });

  document.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]");
    if (!tab) return;
    const group = tab.closest("[data-tabs]");
    if (!group) return;
    const key = group.dataset.tabs;
    App.state.tabs[key] = tab.dataset.tab;
    group.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b === tab));
    document.querySelectorAll('[data-panel-group="' + key + '"] [data-panel]').forEach((p) => {
      p.classList.toggle("active", p.dataset.panel === tab.dataset.tab);
    });
  });
})();
