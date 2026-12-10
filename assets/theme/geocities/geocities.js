/* ==========================================================================
   GeoCities skin behaviour. STUB: an ES module loaded on demand by
   assets/theme/theme-switch.js, and only when the GeoCities skin is in use,
   so professional visitors never download any of it.

   Contract
     enter({ fromUserGesture })  Add everything the skin needs. May be called
                                 on page load (fromUserGesture: false) or
                                 straight after the visitor clicked the
                                 toggle (true). Must be safe to call twice.
     exit()                      Remove everything enter() added: elements,
                                 listeners, timers, audio. Leave the page
                                 exactly as the professional skin expects.

   Roadmap (not built yet)
     Decorations (injected here, removed in exit()):
       - "Under construction" banner and digger GIF
       - Hit counter: static and obviously a joke, no tracking
       - Marquee ticker, flame or rainbow <hr>s
       - "Email me" envelope GIF, guestbook link, fake webring prev/next
       - "Best viewed in Netscape Navigator 4 at 800x600" badge
       - Optional cursor trail (off under prefers-reduced-motion)
     Music:
       - Browsers cannot play .mid files natively. Pre-render each MIDI to a
         small OGG/MP3 with a General MIDI soundfont (authentic Sound Blaster
         sound, no runtime synth) and play it with <audio>.
       - Start it only when fromUserGesture is true; otherwise show a
         90s-style play/stop widget. Remember mute in localStorage.
       - Public-domain or self-written tunes only, not MIDI covers of
         copyrighted songs.
     Assets:
       - GIFs and audio live in assets/theme/geocities/ and load lazily.
       - Self-made, public-domain or clearly licensed only; check the
         licence of anything taken from archives such as GifCities.
     Accessibility:
       - Nothing flashes more than three times a second.
       - All motion sits behind prefers-reduced-motion: no-preference.
       - The toggle stays reachable by keyboard and is never covered.
   ========================================================================== */

const added = []; // every element enter() adds, so exit() can remove it

export function enter({ fromUserGesture = false } = {}) {
  if (document.querySelector(".gc-banner")) return; // already entered

  const main = document.querySelector("main");
  if (main) {
    const banner = document.createElement("div");
    banner.className = "gc-banner";
    banner.setAttribute("role", "note");
    banner.innerHTML =
      '<span class="gc-banner-text">' +
      "*** Welcome to my homepage!!! The 1997 edition is UNDER CONSTRUCTION. " +
      "Come back soon for GIFs, MIDI music and a guestbook! ***" +
      "</span>";
    main.prepend(banner);
    added.push(banner);
  }

  // Placeholder for the music hook: fromUserGesture is the one chance to
  // start audio without a play button.
  void fromUserGesture;
}

export function exit() {
  while (added.length) added.pop().remove();
}
