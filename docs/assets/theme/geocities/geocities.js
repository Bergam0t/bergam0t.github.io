/* ==========================================================================
   GeoCities skin behaviour: a 1998 Furby fan homepage. An ES module loaded on
   demand by assets/theme/theme-switch.js, and only when the GeoCities skin is
   in use, so professional visitors never download any of it.

   Contract
     enter()                     Add everything the skin needs. May be called
                                 on page load or straight after the visitor
                                 clicked the toggle, the one moment a browser
                                 is sure to let music start. Must be safe to
                                 call twice.
     exit()                      Remove everything enter() added: elements,
                                 listeners, timers, audio. Leave the page
                                 exactly as the professional skin expects.

   Art and music live beside this file (gifs/, cursor*.png, audio/). The slots
   and their sizes are listed in CLAUDE.md. A slot whose file is missing hides
   itself, so art can be added later just by saving it under the slot's name.

   Rules
   - Self-made, public-domain or clearly licensed art and tunes only.
   - Nothing flashes more than three times a second.
   - All motion sits behind prefers-reduced-motion: no-preference, and every
     GIF has a -still.png for visitors who ask for reduced motion.
   - The skin toggle stays reachable by keyboard and is never covered.
   ========================================================================== */

const BASE = new URL("./", import.meta.url).href;
const MUTE_KEY = "sr-gc-muted";
const HITS_KEY = "sr-gc-hits";

// Words and meanings as given in the 1998 Furby instruction manual
const FURBISH = [
  ["Dah a-loh u-tye!", "Big light up! (Good morning!)"],
  ["Kah a-tay!", "I'm hungry!"],
  ["Kah noo-loo!", "I'm happy!"],
  ["Kah boo koo-doh.", "I'm not healthy."],
  ["U-nye noh-lah?", "You dance?"],
  ["Kah wee-tee!", "Me sing!"],
  ["Doo-ay!", "Fun!"],
  ["Boo boh-bay.", "No worry."],
  ["Koh-koh!", "More!"],
];

const BADGES = [
  ["made-with-notepad", "Made with Notepad"],
  ["netscape-now", "Netscape Now!"],
  ["y2k-compliant", "Y2K compliant"],
  ["furby-fan", "100% Furby fanatic"],
  ["best-800x600", "Best viewed at 800 by 600"],
];

const added = []; // every element enter() adds, so exit() can remove it
const cleanups = []; // listeners, timers and audio to undo
let hitCounted = false; // one visit per page load, however often you toggle

function el(tag, attrs = {}, html = "") {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (html) node.innerHTML = html;
  added.push(node);
  return node;
}

function on(target, type, handler, options) {
  target.addEventListener(type, handler, options);
  cleanups.push(() => target.removeEventListener(type, handler, options));
}

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    /* storage blocked: forget it */
  }
}

// An animated GIF, swapped for its still frame under reduced motion.
// Sizes come from CSS, so replacement art can be any proportion. If the file
// isn't there (yet), the slot is marked gc-empty and CSS hides it.
function gif(name, alt = "", extraClass = "") {
  const slot = name.split("/").pop();
  const picture = el("picture", { class: `gc-gif gc-gif-${slot} ${extraClass}`.trim() });
  const still = el("source", {
    media: "(prefers-reduced-motion: reduce)",
    srcset: `${BASE}gifs/${name}-still.png`,
  });
  const img = el("img", { alt });
  // listen before src is set, so an early failure is never missed
  img.addEventListener("error", () => picture.classList.add("gc-empty"), { once: true });
  img.src = `${BASE}gifs/${name}.gif`;
  picture.append(still, img);
  return picture;
}

function addBanner(main) {
  const wrapper = el("div", { class: "gc-construction" });
  const banner = el(
    "div",
    { class: "gc-banner", role: "note" },
    '<span class="gc-banner-text">*** Welcome to my homepage!!! This site is ' +
      "UNDER CONSTRUCTION. Sign the guestbook and be nice to the Furbies! ***</span>"
  );
  wrapper.append(gif("under-construction"), banner, gif("under-construction", "", "gc-mirror"));

  const dancers = el("div", { class: "gc-dancers", "aria-hidden": "true" });
  for (let i = 0; i < 6; i++) {
    const dancer = gif("furby-dance", "", i % 2 ? "gc-mirror" : "");
    dancer.style.setProperty("--gc-i", i);
    dancers.append(dancer);
  }

  main.prepend(wrapper, dancers);
}

function addFlankers(main) {
  // showcase pages hide Quarto's title and show a hero title instead
  const title = main.querySelector("h1.hero-title") || main.querySelector("h1.title");
  if (!title) return;
  title.prepend(gif("furby-flank", "", "gc-flank"));
  title.append(gif("furby-flank", "", "gc-flank gc-mirror"));
}

// The home page's languages line, as it might have bragged at the time. The
// real line stays underneath.
function addRetroLanguages(main) {
  const real = main.querySelector("p.languages");
  if (!real) return;
  const joke = el(
    "p",
    { class: "languages gc-languages" },
    '<span class="lang-group">Mostly <span class="lang">Perl</span></span> ' +
      '<span class="lang-group">· also <span class="lang">Visual Basic</span></span>'
  );
  real.before(joke, el("p", { class: "gc-kidding" }, "...just kidding!!!"));
}

// The home page portrait, swapped for the skin's own and put back by exit()
function swapPortrait(main) {
  const img = main.querySelector("img.about-image");
  if (!img) return;
  const original = img.getAttribute("src");
  img.src = `${BASE}profile.jpg`;
  cleanups.push(() => img.setAttribute("src", original));
}

function browserName() {
  const ua = navigator.userAgent;
  // order matters: most browsers also claim to be Chrome or Safari
  if (/Edg(e|A|iOS)?\//.test(ua)) return "Edge";
  if (/OPR\//.test(ua)) return "Opera";
  if (/Firefox\/|FxiOS\//.test(ua)) return "Firefox";
  if (/Chrome\/|CriOS\//.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "a mystery browser";
}

// A joke counter: it only counts this browser's own visits and sends nothing
function visitorNumber() {
  let hits = Number(read(HITS_KEY)) || 0;
  if (!hitCounted) {
    hitCounted = true;
    write(HITS_KEY, ++hits);
  }
  return String(1336 + Math.max(hits, 1)).padStart(6, "0");
}

function addFooter(main) {
  const footer = el("div", { class: "gc-footer" });

  const number = visitorNumber();
  const digits = [...number].map((d) => `<span>${d}</span>`).join("");
  const counter = el(
    "p",
    { class: "gc-counter" },
    "You are visitor number " +
      `<span class="gc-odometer" role="img" aria-label="${Number(number)}">${digits}</span>`
  );

  const sniff = el(
    "p",
    { class: "gc-sniff" },
    `You are using <strong>${browserName()}</strong>?! This page is best viewed ` +
      "in Netscape Navigator 4 at 800&times;600."
  );

  const guestbook = el("p", { class: "gc-guestbook" });
  const link = el("a", { href: "mailto:hi@sammirosser.com?subject=Guestbook%20entry" });
  link.append(gif("email"), " Sign my guestbook!");
  guestbook.append(link);

  const badges = el("ul", { class: "gc-badges", "aria-label": "Web badges" });
  for (const [name, label] of BADGES) {
    const item = el("li");
    item.append(gif(`badges/${name}`, label, "gc-badge"));
    badges.append(item);
  }

  const date = new Date(document.lastModified).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
  const updated = el("p", { class: "gc-updated" }, `Last updated: ${date}`);

  footer.append(el("hr"), counter, sniff, guestbook, badges, updated);
  main.append(footer);
}

function addSparkles() {
  const allowed = window.matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)");
  const layer = el("div", { class: "gc-sparkles", "aria-hidden": "true" });
  const colours = ["#ff00ff", "#00ffff", "#ffff00", "#00ff00", "#ffffff"];
  let last = 0;

  on(
    document,
    "pointermove",
    (event) => {
      if (!allowed.matches || event.pointerType === "touch") return;
      if (event.timeStamp - last < 40 || layer.childElementCount >= 24) return;
      last = event.timeStamp;
      const star = document.createElement("span");
      star.className = "gc-sparkle";
      star.textContent = "✦";
      star.style.left = `${event.clientX + 8}px`;
      star.style.top = `${event.clientY + 12}px`;
      star.style.color = colours[Math.floor(Math.random() * colours.length)];
      star.addEventListener("animationend", () => star.remove());
      layer.append(star);
    },
    { passive: true }
  );

  document.body.append(layer);
}

function addCornerFurby() {
  const corner = el("div", { class: "gc-corner" });
  // the live region must exist before it is filled, or it may not be read out
  const bubble = el("p", { class: "gc-bubble", role: "status" });
  const button = el("button", { type: "button", class: "gc-furby", "aria-label": "Talk to the Furby" });
  const idle = gif("furby-idle");
  const talk = gif("furby-talk");
  talk.hidden = true;
  button.append(idle, talk);

  let timer = 0;
  let previous = -1;
  const settle = () => {
    talk.hidden = true;
    idle.hidden = false;
    bubble.textContent = "";
  };
  on(button, "click", () => {
    let pick = Math.floor(Math.random() * (FURBISH.length - 1));
    if (pick >= previous) pick += 1; // never the same phrase twice running
    previous = pick;
    const [furbish, english] = FURBISH[pick];
    bubble.innerHTML = `<strong>${furbish}</strong> <span>${english}</span>`;
    // with no talking art, the idle art stays up while the bubble shows
    idle.hidden = !talk.classList.contains("gc-empty");
    talk.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(settle, 2500);
  });
  cleanups.push(() => clearTimeout(timer));

  corner.append(bubble, button);
  document.body.append(corner);
}

function addPlayer() {
  const player = el("div", { class: "gc-player", role: "group", "aria-label": "Music player" });
  const bar = el("div", { class: "gc-player-bar", "aria-hidden": "true" }, "&#9835; Media Player");
  const controls = el("div", { class: "gc-player-controls" });
  const play = el("button", { type: "button", "aria-label": "Play music" }, "&#9654;&#xFE0E;");
  const stop = el("button", { type: "button", "aria-label": "Stop music" }, "&#9632;&#xFE0E;");
  const screen = el("span", { class: "gc-player-screen" });
  const track = el("span", { class: "gc-player-track" }, "furby_theme.mid");
  const audio = el("audio", { preload: "none", loop: "", src: `${BASE}audio/furby_theme.mp3` });
  audio.volume = 0.35;

  const show = () => {
    player.classList.toggle("gc-playing", !audio.paused && !audio.error);
    play.setAttribute("aria-pressed", String(!audio.paused && !audio.error));
  };
  const start = () => {
    // blocked autoplay just leaves the play button up; a missing file
    // is reported by the "error" listener
    audio.play().catch(show);
  };

  on(audio, "play", show);
  on(audio, "pause", show);
  on(audio, "error", () => {
    track.textContent = "MIDI not found";
    show();
  });
  on(play, "click", () => {
    write(MUTE_KEY, "0");
    start();
  });
  on(stop, "click", () => {
    write(MUTE_KEY, "1");
    audio.pause();
    if (!audio.error) audio.currentTime = 0;
  });
  cleanups.push(() => {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  });

  screen.append(track);
  controls.append(play, stop, screen);
  player.append(bar, controls, audio);
  document.body.append(player);
  show();

  // Straight after the toggle click this plays. On a page load the browser may
  // refuse, and the visitor presses play like it's 1998.
  if (read(MUTE_KEY) !== "1") start();
}

export function enter() {
  if (document.querySelector(".gc-banner")) return; // already entered

  const main = document.querySelector("main");
  if (main) {
    addBanner(main);
    addFlankers(main);
    addRetroLanguages(main);
    swapPortrait(main);
    addFooter(main);
  }
  addCornerFurby();
  addPlayer();
  addSparkles();
}

export function exit() {
  while (cleanups.length) cleanups.pop()();
  while (added.length) added.pop().remove();
}
