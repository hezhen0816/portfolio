/* player.js — the V2X comparison clip starts from an explicit play button.
 * Without this script the native video controls are the only way to start it. */
(function () {
  "use strict";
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
