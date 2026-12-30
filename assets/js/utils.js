/* Utilitaires généraux : formatage, dates, DOM de base. */
(function () {
  "use strict";

  const esc = (s) =>
    String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const parsable = (iso) => {
    if (!iso) return null;
    if (iso instanceof Date) return iso;
    const s = String(iso);
    const d = new Date(s.length === 10 ? s + "T12:00:00" : s);
    return isNaN(d.getTime()) ? null : d;
  };

  const Fmt = {
    esc,
    money(n, suffix = true) {
      const v = Math.round(Number(n) || 0);
      const txt = v.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ");
      return txt + (suffix ? " FCFA" : "");
    },
    num(n) {
      return (Number(n) || 0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ");
    },
    pct(n) {
      return Math.round(Number(n) || 0) + " %";
    },
    date(iso, style = "short") {
      const d = parsable(iso);
      if (!d) return "—";
      if (style === "long") {
        return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      }
      if (style === "medium") {
        return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
      }
      return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
    },
    dateTime(iso) {
      const d = parsable(iso);
      if (!d) return "—";
      return (
        d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) +
        " · " +
        d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
      );
    },
    time(t) {
      return t || "—";
    },
    monthKey(iso) {
      const d = parsable(iso) || new Date();
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    },
    monthLabel(key) {
      const [y, m] = String(key).split("-").map(Number);
      if (!y || !m) return key;
      const d = new Date(y, m - 1, 1);
      const label = d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
      return label.charAt(0).toUpperCase() + label.slice(1);
    },
    monthShort(key) {
      const [y, m] = String(key).split("-").map(Number);
      const d = new Date(y, m - 1, 1);
      return d.toLocaleDateString("fr-FR", { month: "short" });
    },
    dayName(i) {
      return ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"][Number(i)] || "";
    },
    dayShort(i) {
      return ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"][Number(i)] || "";
    },
    todayISO() {
      const d = new Date();
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    },
    addMonths(key, delta) {
      const [y, m] = String(key).split("-").map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    },
    lastMonths(n, endKey) {
      const end = endKey || Fmt.monthKey(new Date());
      const out = [];
      for (let i = n - 1; i >= 0; i--) out.push(Fmt.addMonths(end, -i));
      return out;
    },
    initials(name) {
      return String(name || "?")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("");
    },
    firstName(name) {
      return String(name || "").split(/\s+/)[0] || "";
    },
    weight(score, max) {
      return max && max !== 20 ? (score / max) * 20 : score;
    },
    eight(avg) {
      if (avg === null || avg === undefined) return "—";
      return (Math.round(Number(avg) * 100) / 100).toFixed(2).replace(".", ",");
    },
  };

  const Util = {
    deepClone(o) {
      return JSON.parse(JSON.stringify(o));
    },
    uid(prefix = "id") {
      return prefix + "_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
    },
    by(arr, key, val) {
      return (arr || []).find((x) => x[key] === val);
    },
    sortBy(arr, key, dir = "asc") {
      return [...(arr || [])].sort((a, b) => {
        const va = typeof key === "function" ? key(a) : a[key];
        const vb = typeof key === "function" ? key(b) : b[key];
        if (va === vb) return 0;
        const r = va > vb ? 1 : -1;
        return dir === "desc" ? -r : r;
      });
    },
    sum(arr, key) {
      return (arr || []).reduce((s, x) => s + Number(typeof key === "function" ? key(x) : x[key] || 0), 0);
    },
    unique(arr) {
      return [...new Set(arr || [])];
    },
    downloadCSV(filename, headers, rows) {
      const escCell = (v) => '"' + String(v === null || v === undefined ? "" : v).replace(/"/g, '""') + '"';
      const lines = [headers.map(escCell).join(";"), ...rows.map((r) => r.map(escCell).join(";"))];
      const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    },
    clamp(n, min, max) {
      return Math.max(min, Math.min(max, n));
    },
  };

  window.Fmt = Fmt;
  window.Util = Util;
})();
