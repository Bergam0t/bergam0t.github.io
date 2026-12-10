/* ==========================================================================
   Scroll reveals for the professional skin (styles in _theme/motion.scss).

   Progressive enhancement: content is only ever hidden once this script has
   tagged it, and only if it starts below the fold. If the script fails, the
   visitor prefers reduced motion, or the browser lacks IntersectionObserver,
   nothing is hidden at all.
   ========================================================================== */

(function () {
  "use strict";

  // Page transitions: the hero only morphs into the next page if it is on
  // screen. Scrolled away, it would fly in from above, so drop its names
  // (_theme/motion.scss) and let the next page fade in. Cleared again when the
  // page comes back from the back-forward cache.
  var root = document.documentElement;
  addEventListener("pageswap", function (e) {
    if (!e.viewTransition) return;
    var panel = document.querySelector(".deco-panel");
    if (panel && panel.getBoundingClientRect().bottom < 80) root.classList.add("ds-no-morph");
  });
  addEventListener("pageshow", function () {
    root.classList.remove("ds-no-morph");
  });

  if (!("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var SELECTOR = [
    ".ext-header", ".ext-body", ".sub-heading", ".group-band", ".cmd-card",
    ".stage", ".flow-step", ".event", ".book-card", ".sessions > li",
    ".related > a", ".talk-card", ".home-featured > *", ".off-duty-card", ".showcase-footer",
    "body:not(.showcase) #quarto-document-content > section.level2",
  ].join(",");

  function reveal(el) {
    el.classList.add("is-in");
    // Drop both classes afterwards, so they don't override hover transitions
    // or leave a translate on the ancestor of a sticky element
    var delay = 700 + 70 * (parseInt(el.style.getPropertyValue("--ds-i"), 10) || 0);
    setTimeout(function () {
      el.classList.remove("ds-reveal", "is-in");
    }, delay);
  }

  function init() {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          reveal(entry.target);
        });
      },
      // threshold 0: a section taller than the window must still trigger
      { rootMargin: "0px 0px -8% 0px", threshold: 0 }
    );

    document.querySelectorAll(SELECTOR).forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return; // on screen: leave it
      if (el.parentElement.closest(".ds-reveal")) return; // no nested fades
      var index = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty("--ds-i", index % 4);
      el.classList.add("ds-reveal");
      io.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
