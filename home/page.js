(function () {
  "use strict";

  const loading = document.getElementById("loading");
  const home = document.getElementById("home");
  const skipMs = 1800;
  let revealed = false;

  function reveal() {
    if (revealed) return;
    revealed = true;

    if (loading) loading.classList.add("is-done");
    if (home) home.classList.add("is-visible");
  }

  window.addEventListener("particles:ready", function () {
    window.setTimeout(reveal, 700);
  });

  window.addEventListener("pointerdown", reveal, { once: true, passive: true });
  window.setTimeout(reveal, skipMs);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    reveal();
  }
})();
