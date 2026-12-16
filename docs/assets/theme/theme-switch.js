/* ==========================================================================
   Site skin switch: "professional" (default) <-> "geocities".

   - _includes/theme-head.html sets <html data-theme> before first paint and,
     in GeoCities mode, links geocities.css straight away (no flash).
   - This script adds the toggle button to the navbar and switches skins live.
   - GeoCities behaviour lives in assets/theme/geocities/geocities.js, an ES
     module loaded only when that skin is in use. It must export
       enter({ fromUserGesture })  add decorations, music, etc.
       exit()                      remove everything enter() added
     fromUserGesture is true only when the visitor has just clicked the
     toggle: the one moment a browser lets audio start without a play button.
   - Other scripts can listen for the "ds:themechange" event on document
     (detail.theme is the new skin) or call window.dsTheme.set(name).
   ========================================================================== */

(function () {
  "use strict";

  var KEY = "sr-theme";
  var GC_CSS = "/assets/theme/geocities/geocities.css";
  var GC_JS = "/assets/theme/geocities/geocities.js";

  var BUTTON = {
    professional: {
      icon: '<path d="M2 1h9.5L15 4.500V15H1V2a1 1 0 0 1 1-1Zm2 1v4h7V2H4Zm4.500 .5v3h1.500v-3H8.500ZM3.500 9v5h9V9h-9Z"/>',
      label: "View the 2003 edition"
    },
    geocities: {
      icon: '<path d="M5 2h6v2h4v10H1V4h4V2Zm1.500 1.500V4h3v-.5h-3Z"/>',
      label: "Back to professional"
    }
  };

  var gcModule = null; // Promise of the geocities module, once requested
  var button = null;
  var busy = false;

  function current() {
    return document.documentElement.getAttribute("data-theme") === "geocities"
      ? "geocities"
      : "professional";
  }

  function save(theme) {
    try {
      localStorage.setItem(KEY, theme);
    } catch (e) {
      /* storage blocked: the choice lasts for this page only */
    }
  }

  function addGeocitiesCss() {
    return new Promise(function (resolve) {
      var link = document.getElementById("gc-css");
      if (link) {
        resolve();
        return;
      }
      link = document.createElement("link");
      link.id = "gc-css";
      link.rel = "stylesheet";
      link.href = GC_CSS;
      link.onload = resolve;
      link.onerror = resolve;
      document.head.appendChild(link);
    });
  }

  function removeGeocitiesCss() {
    var link = document.getElementById("gc-css");
    if (link) link.remove();
  }

  function geocities() {
    if (!gcModule) gcModule = import(GC_JS);
    return gcModule;
  }

  function announce(theme) {
    document.dispatchEvent(new CustomEvent("ds:themechange", { detail: { theme: theme } }));
  }

  function enterGeocities(fromUserGesture) {
    document.documentElement.setAttribute("data-theme", "geocities");
    renderButton();
    return addGeocitiesCss()
      .then(geocities)
      .then(function (mod) {
        if (mod && typeof mod.enter === "function") mod.enter({ fromUserGesture: fromUserGesture });
      })
      .catch(function (err) {
        console.warn("[theme] GeoCities module failed to load", err);
      });
  }

  function exitGeocities() {
    var done = gcModule
      ? gcModule.then(function (mod) {
          if (mod && typeof mod.exit === "function") mod.exit();
        }).catch(function () {})
      : Promise.resolve();
    return done.then(function () {
      removeGeocitiesCss();
      document.documentElement.setAttribute("data-theme", "professional");
      renderButton();
    });
  }

  function setTheme(theme, fromUserGesture) {
    if (theme !== "geocities" && theme !== "professional") return Promise.resolve();
    if (theme === current()) return Promise.resolve();
    save(theme);
    var step = theme === "geocities" ? enterGeocities(!!fromUserGesture) : exitGeocities();
    return step.then(function () {
      announce(theme);
    });
  }

  function renderButton() {
    if (!button) return;
    var theme = current();
    var spec = BUTTON[theme];
    button.setAttribute("aria-pressed", theme === "geocities" ? "true" : "false");
    button.setAttribute("aria-label", spec.label);
    button.title = spec.label;
    button.querySelector("svg").innerHTML = spec.icon;
    button.querySelector(".ds-theme-toggle-label").textContent = spec.label;
  }

  function buildButton() {
    button = document.createElement("button");
    button.type = "button";
    button.className = "ds-theme-toggle";
    button.innerHTML =
      '<svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor" fill-rule="evenodd" aria-hidden="true"></svg>' +
      '<span class="ds-theme-toggle-label"></span>';
    button.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      var next = current() === "geocities" ? "professional" : "geocities";
      setTheme(next, true).then(function () {
        busy = false;
      });
    });

    var tools = document.querySelector("#quarto-header .quarto-navbar-tools");
    if (!tools) {
      var collapse = document.querySelector("#quarto-header #navbarCollapse");
      if (!collapse) return;
      tools = document.createElement("div");
      tools.className = "quarto-navbar-tools";
      collapse.appendChild(tools);
    }
    tools.appendChild(button);
    renderButton();
  }

  function init() {
    buildButton();
    // Arrived in GeoCities mode (saved choice or ?theme=): start the skin
    // without a user gesture, so music waits for its play button.
    if (current() === "geocities") enterGeocities(false);
  }

  window.dsTheme = {
    get: current,
    set: function (theme) {
      return setTheme(theme, false);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
