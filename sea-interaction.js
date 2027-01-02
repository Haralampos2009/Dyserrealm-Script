(() => {
  "use strict";

  const scene = document.querySelector(".sea-scene");
  if (!scene) return;

  scene.addEventListener("click", event => {
    const rect = scene.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const splash = document.createElement("span");
    const penguin = document.createElement("span");

    splash.className = "click-splash";
    splash.style.left = `${x}px`;
    splash.style.top = `${y}px`;
    penguin.className = "click-penguin";
    penguin.style.left = `${Math.max(24, Math.min(rect.width - 70, x - 30))}px`;
    scene.append(splash, penguin);

    window.setTimeout(() => splash.remove(), 1300);
    window.setTimeout(() => penguin.remove(), 4300);
  });
})();
