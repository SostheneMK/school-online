/* Amorçage, routage et gestion globale des interactions. */
(function () {
  "use strict";

  const root = document.getElementById("root");

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    return raw.split("/").filter(Boolean).map(decodeURIComponent);
  }

  function renderRoute(scrollTop) {
    const parts = parseHash();
    const user = Store.currentUser();

    if (user && user.active === false) {
      Store.logout();
      UI.toast("Votre compte a été désactivé. Contactez l'administration.", "error");
    }

    if (parts.length === 0) {
      root.innerHTML = Public.home();
      document.title = "Lycée Les Palmiers — Une école connectée";
      if (scrollTop) window.scrollTo(0, 0);
      return;
    }

    if (parts[0] === "actualites") {
      root.innerHTML = Public.news();
      document.title = "Actualités — Lycée Les Palmiers";
      if (scrollTop) window.scrollTo(0, 0);
      return;
    }

    if (parts[0] === "article") {
      root.innerHTML = Public.article(parts[1]);
      document.title = "Actualité — Lycée Les Palmiers";
      if (scrollTop) window.scrollTo(0, 0);
      return;
    }

    if (parts[0] === "connexion" || parts[0] === "inscription") {
      if (Store.currentUser()) {
        location.hash = "#/app";
        return;
      }
      root.innerHTML = parts[0] === "connexion" ? Public.login() : Public.signup();
      document.title = "Connexion — Lycée Les Palmiers";
      if (scrollTop) window.scrollTo(0, 0);
      return;
    }

    if (parts[0] === "app") {
      if (!Store.currentUser()) {
        UI.toast("Connectez-vous pour accéder à votre espace.", "info");
        location.hash = "#/connexion";
        return;
      }
      let view = parts[1] || "overview";
      let param = parts[2] || null;
      if (view === "communication") {
        const tab = ["messages", "convocations", "announcements"].includes(param) ? param : null;
        if (tab) App.state.tabs.communication = tab;
        param = tab;
      }
      if (!App.views[view]) view = "notfound";
      root.innerHTML = App.renderApp(view, param);
      App.state.route = view;
      App.state.param = param;
      document.title = (App.pageTitle(view) || "Mon espace") + " — Lycée Les Palmiers";
      if (scrollTop) window.scrollTo(0, 0);
      return;
    }

    root.innerHTML = Public.home();
    if (scrollTop) window.scrollTo(0, 0);
  }

  App.refresh = function () { renderRoute(false); };

  document.addEventListener("click", function (e) {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const fn = App.actions[el.dataset.act];
    if (!fn) return;
    e.preventDefault();
    fn(el, e);
  });

  document.addEventListener("submit", function (e) {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    const handler = App.forms[form.dataset.form];
    if (!handler) return;
    const data = {};
    new FormData(form).forEach(function (value, key) {
      if (key.endsWith("[]")) {
        const k = key.slice(0, -2);
        (data[k] = data[k] || []).push(value);
      } else {
        data[key] = value;
      }
    });
    handler(data, form, e);
  });

  window.addEventListener("hashchange", function () { renderRoute(true); });

  if (!location.hash) {
    history.replaceState(null, "", "#/");
  }
  renderRoute(false);
})();
