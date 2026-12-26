(function () {
  "use strict";
  var discordInvite = "https://discord.gg/eYzRu2H8d";

  function mountHeaderExtras() {
    var header = document.querySelector("header.topbar");
    if (!header) return;

    var account = header.querySelector(".account");
    if (account && !account.querySelector(".discord-join-link")) {
      var discordLink = document.createElement("a");
      discordLink.className = "discord-join-link";
      discordLink.href = discordInvite;
      discordLink.target = "_blank";
      discordLink.rel = "noopener noreferrer";
      discordLink.setAttribute("aria-label", "Join the Dyserrealm Discord server");
      discordLink.title = "Join the Dyserrealm Discord server";
      discordLink.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.7 5.4A16.3 16.3 0 0 0 15.7 4l-.5 1a15.2 15.2 0 0 1 3.1 1.5 11.6 11.6 0 0 0-12.6 0A15.2 15.2 0 0 1 8.8 5l-.5-1a16.3 16.3 0 0 0-4 1.4C1.7 9.3 1 13 1.7 17.5a16 16 0 0 0 4.9 2.5l1.1-1.8-1.8-.9.4-.3a11.7 11.7 0 0 0 11.5 0l.4.3-1.8.9 1.1 1.8a16 16 0 0 0 4.9-2.5c.9-5.3-.8-8.8-2.7-12.1Z"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/></svg><span>JOIN DISCORD</span>';
      account.insertBefore(discordLink, account.firstChild);
    }

    if (document.querySelector(".scroll-guide")) return;

    var guide = document.createElement("div");
    guide.className = "scroll-guide";
    guide.innerHTML = '<span class="scroll-guide__track"><span class="scroll-guide__fill"></span></span><button class="scroll-guide__marker" type="button" aria-label="Scroll to top" title="Scroll to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></button>';
    document.body.appendChild(guide);

    guide.querySelector(".scroll-guide__marker").addEventListener("click", function () {
      var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    var updateQueued = false;
    function updateScrollState() {
      updateQueued = false;
      var root = document.documentElement;
      var maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
      var progress = maxScroll ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      root.style.setProperty("--page-scroll-progress", (progress * 100) + "%");
      guide.classList.toggle("is-visible", maxScroll > 80);
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    function queueScrollState() {
      if (updateQueued) return;
      updateQueued = true;
      window.requestAnimationFrame(updateScrollState);
    }
    window.addEventListener("scroll", queueScrollState, { passive: true });
    window.addEventListener("resize", queueScrollState);
    updateScrollState();
  }

  function syncActiveTab() {
    var path = window.location.pathname || "/";
    var currentParts = path.split("/").filter(Boolean);
    var current = (currentParts.pop() || "index.html").toLowerCase();
    if (current === "dyserrealm-script" || current === "index.html") current = "index.html";

    document.querySelectorAll("nav.site-tabs a").forEach(function (link) {
      var targetPath;
      try {
        targetPath = new URL(link.getAttribute("href") || "index.html", window.location.href).pathname;
      } catch (_) {
        targetPath = link.getAttribute("href") || "index.html";
      }
      var targetParts = targetPath.split("/").filter(Boolean);
      var target = (targetParts.pop() || "index.html").toLowerCase();
      if (!target) target = "index.html";
      var active = target === current;
      link.classList.toggle("active-tab", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    mountHeaderExtras();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncActiveTab);
  else syncActiveTab();
  window.addEventListener("pageshow", syncActiveTab);
})();
