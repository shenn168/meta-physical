// ============================================
// THEME MANAGER — FIXED
// ============================================

var ThemeManager = (function () {
  var STORAGE_KEY = "nde-sde-theme";

  function init() {
    try {
      chrome.storage.local.get([STORAGE_KEY], function (result) {
        var theme = (result && result[STORAGE_KEY]) || "light";
        apply(theme);
      });
    } catch (e) {
      apply("light");
    }
  }

  function toggle() {
    var current = document.documentElement.getAttribute("data-theme") || "light";
    var next = current === "light" ? "dark" : "light";
    apply(next);
    try {
      chrome.storage.local.set({ [STORAGE_KEY]: next });
    } catch (e) {
      console.warn("Could not persist theme:", e);
    }
  }

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }

  function getCurrent() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  return {
    init: init,
    toggle: toggle,
    apply: apply,
    getCurrent: getCurrent
  };
})();