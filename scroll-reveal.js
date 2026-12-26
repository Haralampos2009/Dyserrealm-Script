(() => {
  "use strict";

  function penguin(className, x, y, scale = 1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <ellipse class="penguin-shadow" cx="0" cy="147" rx="33" ry="6"/>
      <g class="pond-penguin ${className}">
      <path class="penguin-flipper penguin-flipper--far" d="M23 67c22 9 30 36 15 62-8 8-16 12-22 13l-5-18 11-23z"/>
      <path class="penguin-body" d="M0 15c-20 0-31 16-31 38-12 11-18 29-17 52 1 27 16 42 48 44 32-2 47-17 48-44 1-23-5-41-17-52 0-22-11-38-31-38z"/>
      <path class="penguin-flipper" d="M-27 68c-20 10-25 37-12 61 6 7 13 12 20 14l7-18-10-25z"/>
      <path class="penguin-belly" d="M-20 67c4-10 11-15 20-15s16 5 20 15l9 48c-6 16-16 23-29 23s-23-7-29-23z"/>
      <path class="penguin-cheek" d="M16 43c3-8 8-12 14-13 4 8 3 16-2 22-4 4-9 5-15 4z"/>
      <circle class="penguin-eye" cx="13" cy="39" r="2.5"/>
      <circle class="penguin-eye-glint" cx="14" cy="38" r=".8"/>
      <path class="penguin-beak" d="m25 45 12 6-13 7-7-5z"/>
      <path class="penguin-foot" d="M-17 136c-7 4-12 8-16 12 9 4 21 3 31-1l2-7zm34 0c7 4 12 8 16 12-9 4-21 3-31-1l-2-7z"/>
      <path class="penguin-feather" d="M-15 79c-5 12-6 25-2 36m31-37c5 11 6 24 2 35"/>
      </g>
    </g>`;
  }

  function splash(className, x) {
    return `<g class="pond-splash ${className}" transform="translate(${x} 615)">
      <path d="M0 8q-22-29-12-55 19 20 17 43 12-33 34-41 1 27-19 47 28-19 49-10-15 24-51 31z" fill="#bdefff" stroke="#f2fdff" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="-24" cy="-35" r="5" fill="#eafaff"/><circle cx="49" cy="-49" r="4" fill="#eafaff"/>
      <circle cx="66" cy="-16" r="3" fill="#eafaff"/>
    </g>`;
  }

  function enhanceHero() {
    const hero = document.querySelector("#home .hero");
    const copy = hero?.firstElementChild;
    const heading = copy?.querySelector("h1");
    const scene = hero?.querySelector(".orb-area");
    if (!copy || !heading || !scene) return;

    copy.classList.add("hero-copy");
    heading.classList.add("hero-brand-title");
    heading.setAttribute("aria-label", "Dyserrealm Script");
    heading.replaceChildren(...Array.from("DYSERREALM", (letter, index) => {
      const span = document.createElement("span");
      span.className = "hero-brand-letter";
      span.setAttribute("aria-hidden", "true");
      span.style.animationDelay = (80 + index * 55) + "ms";
      span.textContent = letter;
      return span;
    }));

    const wordmark = document.createElement("div");
    wordmark.className = "hero-wordmark";
    const suffix = document.createElement("span");
    suffix.className = "hero-brand-suffix";
    suffix.textContent = "/ SCRIPT";
    const tagline = document.createElement("p");
    tagline.className = "hero-brand-tagline";
    tagline.textContent = "BUILD IN THE SHADOWS.";
    wordmark.append(heading, suffix, tagline);
    hero.insertBefore(scene, hero.firstChild);
    hero.insertBefore(wordmark, copy);

    scene.classList.add("ice-pond-scene");
    scene.setAttribute("role", "img");
    scene.setAttribute("aria-label", "Moonlit snow mountains, icy water, and penguins leaping into the pond");
    scene.innerHTML = `<svg class="ice-pond-art" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="winter-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#07111f"/><stop offset=".52" stop-color="#132b46"/><stop offset="1" stop-color="#31566d"/></linearGradient>
        <radialGradient id="moon-halo"><stop stop-color="#e9f8ff" stop-opacity=".48"/><stop offset=".35" stop-color="#b8dcff" stop-opacity=".17"/><stop offset="1" stop-color="#9ccaff" stop-opacity="0"/></radialGradient>
        <linearGradient id="moon-face" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#fffef0"/><stop offset=".68" stop-color="#d8e9f4"/><stop offset="1" stop-color="#a9c6d9"/></linearGradient>
        <linearGradient id="mountain-far" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#55738d"/><stop offset="1" stop-color="#263c53"/></linearGradient>
        <linearGradient id="mountain-near" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#344b64"/><stop offset="1" stop-color="#16283c"/></linearGradient>
        <linearGradient id="lake-water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#285b72"/><stop offset=".42" stop-color="#12394f"/><stop offset="1" stop-color="#081b2c"/></linearGradient>
        <linearGradient id="ice-edge" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#edfaff" stop-opacity=".94"/><stop offset=".48" stop-color="#92d7ed" stop-opacity=".8"/><stop offset="1" stop-color="#c9efff" stop-opacity=".58"/></linearGradient>
        <linearGradient id="penguin-dark" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#405b69"/><stop offset=".38" stop-color="#14232d"/><stop offset="1" stop-color="#050d17"/></linearGradient>
        <linearGradient id="penguin-white" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".7" stop-color="#dbeaf0"/><stop offset="1" stop-color="#a9c5d0"/></linearGradient>
        <linearGradient id="penguin-orange" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd783"/><stop offset="1" stop-color="#e47b43"/></linearGradient>
        <filter id="moon-glow" x="-.8" y="-.8" width="2.6" height="2.6"><feGaussianBlur stdDeviation="24"/></filter>
        <filter id="lake-haze" x="-.1" y="-.5" width="1.2" height="2"><feGaussianBlur stdDeviation="16"/></filter>
      </defs>
      <rect width="1440" height="900" fill="url(#winter-sky)"/>
      <circle cx="720" cy="206" r="228" fill="url(#moon-halo)"/>
      <circle cx="720" cy="206" r="105" fill="#dfedff" opacity=".36" filter="url(#moon-glow)"/>
      <circle cx="720" cy="206" r="86" fill="url(#moon-face)"/>
      <path d="M676 164q16-14 31 0t-3 28q-22 4-28-12m53 39q19-16 37-3t-3 27q-25 7-34-11m-65 25q12-10 22-2t-1 16q-16 4-21-6" fill="#a5bdd0" opacity=".26"/>
      <g class="winter-stars" fill="#e8f7ff">
        <circle cx="116" cy="93" r="2"/><circle cx="233" cy="177" r="1.7"/><circle cx="365" cy="86" r="2"/>
        <circle cx="493" cy="146" r="1.2"/><circle cx="915" cy="88" r="1.6"/><circle cx="1054" cy="154" r="2"/>
        <circle cx="1268" cy="75" r="1.7"/><circle cx="1350" cy="214" r="1.2"/><circle cx="166" cy="259" r="1.3"/>
        <path d="M322 205v12m-6-6h12M1110 89v12m-6-6h12M1280 265v10m-5-5h10" stroke="#e8f7ff" stroke-width="1.5" opacity=".8"/>
      </g>
      <path d="M0 586c81-47 124-111 174-116 56-5 79-74 123-118 42 43 64 109 116 118 57 9 109-81 151-140 47 51 65 113 116 131 54 19 99-68 146-121 43 48 65 109 116 125 61 19 105-76 147-130 50 54 71 113 120 124 48 10 106-54 151-50 38 3 57 63 80 82v308H0z" fill="url(#mountain-far)"/>
      <path d="M260 381c13-12 25-23 37-47 17 19 28 42 44 58-15-8-25-15-34-12-10 4-16 17-25 19-8-9-14-14-22-18zm259-51c17-17 31-37 45-59 17 23 30 49 48 71-15-8-26-16-37-14-10 2-17 17-26 20-9-7-19-13-30-18zm259-9c17-15 29-33 42-49 18 22 29 44 45 65-19-12-27-15-38-11-9 3-15 16-23 18-8-8-15-15-26-23zm259-16c15-17 29-37 42-54 17 24 30 50 48 73-16-10-27-16-38-13-10 3-16 16-25 19-9-8-18-16-27-25z" fill="#edf6fa" opacity=".84"/>
      <path d="M0 615c82-42 123-93 177-94 48-1 75-62 116-103 40 39 63 85 109 97 51 13 104-58 151-103 39 45 68 90 112 99 53 11 91-50 138-86 48 42 71 90 119 95 56 6 95-58 142-92 45 37 81 83 126 81 46-2 88-56 130-63 49-9 79 35 120 68v255H0z" fill="url(#mountain-near)"/>
      <path d="M266 434c10-11 19-22 27-35 13 14 24 30 37 43-12-6-21-10-29-8-9 3-15 12-22 15-4-5-8-10-13-15zm269-42c12-12 24-24 35-37 13 16 23 33 37 48-15-8-22-11-30-8-8 2-15 11-22 14-6-6-13-12-20-17zm274-18c13-10 24-21 35-33 13 15 23 29 36 42-13-6-22-9-29-6-8 3-14 11-21 14-7-6-13-12-21-17zm262-23c12-11 24-24 34-36 15 15 25 32 40 46-14-7-23-11-32-8-9 3-15 12-22 15-7-6-13-12-20-17z" fill="#dcecf4" opacity=".8"/>
      <path d="M0 583q144-30 276 2t256 4q156-42 296-3t284 4q160-44 328-4v314H0z" fill="#102b40"/>
      <path d="M0 618q142-47 272-3 125 43 254 3 145-46 292 0 137 42 285 2 161-44 337 3v277H0z" fill="url(#lake-water)"/>
      <path d="M0 620q148-35 272 5 132 42 254 0 154-49 292 1 132 43 285 0 172-46 337 7" fill="none" stroke="url(#ice-edge)" stroke-width="13" opacity=".76"/>
      <path d="M0 636q152-30 270 11 122 43 255-2 152-50 292 1 139 48 286 3 160-49 337 3" fill="none" stroke="#effcff" stroke-opacity=".54" stroke-width="3"/>
      <ellipse cx="720" cy="657" rx="440" ry="84" fill="#c6e8ff" opacity=".09" filter="url(#lake-haze)"/>
      <path d="M650 302q44 12 85 1m-118 12q77 17 150 2m-112 14q38 8 77 0m-112 16q52 10 107 2m-77 16q31 5 62 1" fill="none" stroke="#eaf7ff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round"/>
      <g class="winter-snow" fill="#eaf8ff">
        <circle cx="72" cy="334" r="2"/><circle cx="205" cy="371" r="1.5"/><circle cx="419" cy="317" r="1.8"/>
        <circle cx="992" cy="359" r="1.5"/><circle cx="1176" cy="324" r="2"/><circle cx="1378" cy="389" r="1.3"/>
        <circle cx="304" cy="526" r="1.7"/><circle cx="1127" cy="507" r="1.6"/><circle cx="1275" cy="554" r="2"/>
      </g>
      <path d="M80 607q160-24 302 0m695 1q135-23 255 3M131 675q90-16 168 1m836-2q94-20 174 0M450 725q82-12 166 4m221-1q99-16 191 1" fill="none" stroke="#d7f0ff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
      <path d="M560 647q70-12 132 1m244-1q69-14 130 2M670 695q50-8 92 2m253-3q59-10 106 2" fill="none" stroke="#effaff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>
      ${penguin("penguin-leap penguin-leap--one", 570, 465, .76)}
      ${penguin("penguin-leap penguin-leap--two", 720, 456, .9)}
      ${penguin("penguin-leap penguin-leap--three", 870, 468, .72)}
      ${splash("pond-splash--one", 570)}
      ${splash("pond-splash--two", 720)}
      ${splash("pond-splash--three", 870)}
      <g class="lake-ripples" fill="none" stroke="#d8f6ff" stroke-linecap="round">
        <path d="M476 615q70-18 140 0m-126 11q56-12 112 0M677 620q64-17 130 0m-114 11q48-11 98 0M833 616q58-15 116 0m-100 11q42-10 84 0" stroke-width="3"/>
        <path d="M528 674q37-8 73 0m188 2q45-10 90 0m83-25q34-7 68 0" stroke-width="2" opacity=".5"/>
      </g>
      <path d="M0 835q153-28 300 2t282-1q150-31 294 0t287 2q140-31 277 2v60H0z" fill="#071624" opacity=".78"/>
      <path d="M0 835q153-28 300 2t282-1q150-31 294 0t287 2q140-31 277 2" fill="none" stroke="#c8e9f8" stroke-opacity=".4" stroke-width="4"/>
    </svg>`;
  }

  enhanceHero();

  const targets = document.querySelectorAll("[data-scroll-reveal]");
  if (!targets.length || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.documentElement.classList.add("scroll-reveal-ready");
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("scroll-reveal-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

  targets.forEach(target => observer.observe(target));
})();
