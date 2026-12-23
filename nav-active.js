(function () {
  "use strict";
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
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncActiveTab);
  else syncActiveTab();
  window.addEventListener("pageshow", syncActiveTab);
})();
