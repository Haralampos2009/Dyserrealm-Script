(() => {
  "use strict";

  const scene = document.querySelector(".sea-scene");
  if (!scene) return;

  const animateTitleLetters = selector => {
    const host = document.querySelector(selector);
    if (!host) return;
    const small = host.querySelector("small");
    const main = host.querySelector("span");
    if (main) {
      main.innerHTML = [...main.textContent].map((letter, index) =>
        `<i style="--letter-index:${index}">${letter}</i>`
      ).join("");
    }
    if (small) {
      small.innerHTML = [...small.textContent].map((letter, index) =>
        `<i style="--letter-index:${index}">${letter}</i>`
      ).join("");
    }
  };

  animateTitleLetters(".sea-title");
  animateTitleLetters(".sea-title-reflection");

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
