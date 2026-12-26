(() => {
  "use strict";

  function penguin(className, x, y, scale = 1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})"><g class="pond-penguin ${className}">
      <ellipse class="penguin-shadow" cx="0" cy="145" rx="34" ry="7"/>
      <path class="penguin-flipper" d="M-26 72C-48 83-48 116-31 128l17-18z"/>
      <path class="penguin-flipper penguin-flipper--far" d="M25 73c21 10 25 39 9 54l-17-20z"/>
      <ellipse class="penguin-body" cx="0" cy="96" rx="36" ry="52"/>
      <path class="penguin-belly" d="M-23 81c3-14 12-22 24-22s22 8 24 22l6 37c-8 12-18 17-30 17s-23-5-30-17z"/>
      <circle class="penguin-head" cx="0" cy="45" r="29"/>
      <path class="penguin-face" d="M-19 39c4-13 13-19 21-19 11 0 18 7 21 19-4 9-12 14-21 14-10 0-17-5-21-14z"/>
      <path class="penguin-cheek" d="M-18 43c2 8 7 12 13 13l-2 8c-9-2-16-8-18-17z"/>
      <circle class="penguin-eye" cx="10" cy="43" r="3.1"/>
      <circle class="penguin-eye-glint" cx="11" cy="42" r="1"/>
      <path class="penguin-beak" d="m22 48 17 6-16 8-7-5z"/>
      <path class="penguin-foot" d="M-20 132c-9 5-15 9-19 14 9 4 24 3 35-2l2-7zm39 0c9 5 15 9 19 14-9 4-24 3-35-2l-2-7z"/>
      <path class="penguin-feather" d="M-13 78c-5 12-6 28-2 39m28-39c5 12 6 28 2 39"/>
    </g></g>`;
  }

  function enhanceHero() {
    const hero = document.querySelector("#home .hero");
    const heading = hero?.querySelector("h1");
    const pond = hero?.querySelector(".orb-area");
    if (!heading || !pond) return;

    heading.classList.add("hero-brand-title");
    heading.setAttribute("aria-label", "Dyserrealm");
    heading.replaceChildren(...Array.from("DYSERREALM", (letter, index) => {
      const span = document.createElement("span");
      span.className = "hero-brand-letter";
      span.setAttribute("aria-hidden", "true");
      span.style.animationDelay = (80 + index * 55) + "ms";
      span.textContent = letter;
      return span;
    }));

    const tagline = document.createElement("p");
    tagline.className = "hero-brand-tagline";
    tagline.textContent = "BUILD IN THE SHADOWS.";
    heading.after(tagline);

    pond.classList.add("ice-pond-scene");
    pond.setAttribute("role", "img");
    pond.setAttribute("aria-label", "Original illustration of penguins jumping into a frozen pond");
    pond.innerHTML = `<svg class="ice-pond-art" viewBox="0 0 620 460" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="pond-sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#102c42"/><stop offset=".58" stop-color="#153d55"/><stop offset="1" stop-color="#102437"/></linearGradient>
        <linearGradient id="pond-ice" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0fdff"/><stop offset=".35" stop-color="#9ee6f3"/><stop offset="1" stop-color="#4f9db8"/></linearGradient>
        <linearGradient id="pond-water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2aa1be"/><stop offset=".55" stop-color="#0e526f"/><stop offset="1" stop-color="#082e48"/></linearGradient>
        <linearGradient id="penguin-dark" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#304d5b"/><stop offset=".38" stop-color="#101c29"/><stop offset="1" stop-color="#060d16"/></linearGradient>
        <linearGradient id="penguin-white" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".7" stop-color="#dbeaf0"/><stop offset="1" stop-color="#a9c5d0"/></linearGradient>
        <linearGradient id="penguin-orange" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd783"/><stop offset="1" stop-color="#e47b43"/></linearGradient>
        <filter id="pond-shadow" x="-.3" y="-.3" width="1.6" height="1.8"><feGaussianBlur stdDeviation="9"/></filter>
      </defs>
      <rect x="10" y="8" width="600" height="438" rx="30" fill="url(#pond-sky)" stroke="#bcefff" stroke-opacity=".19"/>
      <path d="M10 250Q112 203 207 245t193-1q101-50 210 8v194H10z" fill="#b9e8f4" opacity=".11"/>
      <path d="M10 286q84-48 157-8t153-15q83-38 159 6t131-1v178H10z" fill="#e1faff" opacity=".1"/>
      <g class="pond-snowfall" fill="#eafcff">
        <circle cx="92" cy="67" r="2"/><circle cx="183" cy="110" r="1.5"/><circle cx="299" cy="54" r="2"/>
        <circle cx="473" cy="88" r="1.7"/><circle cx="540" cy="54" r="1.2"/><circle cx="128" cy="179" r="1.3"/>
        <circle cx="510" cy="190" r="2"/><circle cx="356" cy="113" r="1.2"/><circle cx="63" cy="218" r="1.4"/>
      </g>
      <path d="M49 285q52-62 111-8 35-53 77-10 45-45 84 1 43-47 88-4 43-49 90 5 39-41 72 16l-11 38H61z" fill="#d9f7ff" opacity=".7"/>
      <ellipse cx="311" cy="371" rx="239" ry="43" fill="#061925" opacity=".52" filter="url(#pond-shadow)"/>
      <ellipse cx="310" cy="323" rx="253" ry="105" fill="url(#pond-ice)" stroke="#e8fbff" stroke-width="4"/>
      <ellipse cx="310" cy="322" rx="229" ry="87" fill="#a9e3ee" opacity=".72"/>
      <ellipse cx="310" cy="319" rx="211" ry="69" fill="url(#pond-water)" stroke="#e4fbff" stroke-width="3"/>
      <path d="M112 313q65-38 132-5 56 27 119-5 63-30 134 4" fill="none" stroke="#bceeff" stroke-opacity=".72" stroke-width="3"/>
      <path d="M145 337q50-22 102-1m115-2q52-20 94 0M217 365q43-14 82 0m-12-57q45-17 84-2" fill="none" stroke="#bceeff" stroke-opacity=".34" stroke-width="2" stroke-linecap="round"/>
      <path d="M89 315q36-44 66-26m290-4q36-24 64 6M123 352l19-12 21 8m284-2 18-13 20 7" fill="none" stroke="#f4feff" stroke-opacity=".82" stroke-width="4" stroke-linecap="round"/>
      ${penguin("penguin--idle", 205, 95)}
      ${penguin("penguin--idle penguin--small", 500, 139, .74)}
      ${penguin("penguin--dive", 407, 91)}
      <ellipse cx="310" cy="324" rx="207" ry="67" fill="#2c98b2" opacity=".28"/>
      <path class="pond-ripple pond-ripple--one" d="M345 314q42-19 84 0m-74 10q31-13 63 0" fill="none" stroke="#c6f5ff" stroke-width="3" stroke-linecap="round"/>
      <path class="pond-ripple pond-ripple--two" d="M373 321q29-13 58 0" fill="none" stroke="#e4fbff" stroke-width="2" stroke-linecap="round"/>
      <g class="pond-splash" fill="#c6f5ff" stroke="#effcff" stroke-width="2">
        <path d="M367 307q-14-24-9-43 15 18 17 34 8-27 25-37 1 22-13 42 21-17 38-15-12 20-40 29z"/>
        <circle cx="355" cy="270" r="4"/><circle cx="402" cy="255" r="3"/><circle cx="423" cy="286" r="4"/>
      </g>
      <path d="M178 405q49 16 92 3m126 2q34 9 63-2" fill="none" stroke="#effcff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
      <text x="310" y="431" text-anchor="middle" fill="#d8f8ff" fill-opacity=".72" font-family="monospace" font-size="10" letter-spacing="3">FROST / PENGUIN BAY</text>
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
