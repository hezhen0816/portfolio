/* projects.js — keep each filtered category under one heading. */
(function () {
  "use strict";
  const bar = document.getElementById("filters");
  if (!bar) return;

  const filterBar = bar.closest(".filter-bar");
  const main = filterBar.closest("main");
  const groups = [...document.querySelectorAll(".cat-group")];
  const featuredGrid = document.querySelector('[data-group="featured"] .pgrid');
  const featuredCards = [...featuredGrid.children];
  const buttons = new Map();

  function updateFade() {
    filterBar.classList.toggle("can-scroll-forward", bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 1);
  }

  function showSelectedChip(button) {
    if (bar.scrollWidth <= bar.clientWidth) return;
    const row = bar.getBoundingClientRect();
    const chip = button.getBoundingClientRect();
    if (chip.left < row.left + 6 || chip.right > row.right - 24) {
      bar.scrollBy({ left: (chip.left + chip.right - row.left - row.right) / 2, behavior: "instant" });
    }
  }

  function syncFilterBar() {
    main.style.setProperty("--filter-offset", (filterBar.getBoundingClientRect().height + 12) + "px");
    updateFade();
  }

  function addFilter(id, label, group) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = label;
    button.addEventListener("click", () => {
      const wasSticky = filterBar.getBoundingClientRect().top <= 0;
      apply(id, group);
      if (wasSticky) (group || groups[0]).scrollIntoView({ behavior: "instant" });
    });
    buttons.set(id, button);
    bar.append(button);
  }

  function apply(id, group) {
    if (featuredCards.some(card => card.parentElement !== featuredGrid)) {
      featuredGrid.append(...featuredCards);
    }
    if (group && id !== "featured") {
      const matches = featuredCards.filter(card => card.dataset.cat === id);
      group.querySelector(".pgrid").prepend(...matches);
    }
    groups.forEach(section => { section.hidden = Boolean(group && section !== group); });
    buttons.forEach((button, key) => button.setAttribute("aria-pressed", String(key === id)));
    showSelectedChip(buttons.get(id));
    syncFilterBar();
  }

  addFilter("all", "全部");
  groups.forEach(group => addFilter(group.dataset.group, group.querySelector("h2").textContent, group));
  apply("all");
  bar.addEventListener("scroll", updateFade, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(syncFilterBar).observe(filterBar);
  else window.addEventListener("resize", syncFilterBar);

  function fromHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !target.closest("[hidden]")) return;
    apply("all");
    target.scrollIntoView({ behavior: "instant" });
  }
  window.addEventListener("hashchange", fromHash);

  const player = document.querySelector(".v2x-player");
  if (player) {
    const video = player.querySelector("video");
    const playButton = player.querySelector("button");
    playButton.hidden = false;
    playButton.addEventListener("click", () => video.play().catch(() => {}));
    video.addEventListener("playing", () => {
      const handOffFocus = document.activeElement === playButton;
      playButton.hidden = true;
      if (handOffFocus) video.focus({ preventScroll: true });
    }, { once: true });
  }
})();
