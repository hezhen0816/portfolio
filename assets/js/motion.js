/* motion.js — restrained scroll-in motion for the drawing-sheet site.
 *
 * Progressive enhancement: without this script (or with reduced motion) every
 * element is already in its final state. The pre-animation state only exists
 * under html.js-motion, which is set here before the body is painted, so this
 * file is loaded synchronously from <head> (it is tiny and does no DOM work
 * until DOMContentLoaded).
 *
 * Dimension lines and bars reveal once. Muted preview clips only play while
 * in view, and any visitor interaction gives them control of playback.
 */
(function () {
  "use strict";
  var root = document.documentElement;
  var preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  var canObserve = "IntersectionObserver" in window;
  root.classList.toggle("js-motion", canObserve && !preference.matches);

  // Pause/play toggle for clips that have no native controls. Runs for everyone,
  // including reduced-motion visitors (who get no autoplay but may still press play).
  function bindToggles() {
    Array.prototype.forEach.call(document.querySelectorAll(".vtoggle"), function (b) {
      var v = b.querySelector("video");
      if (!v) return;
      // Corner icon showing the current state; label follows the video so autoplay is reflected too.
      var icon = document.createElement("span");
      icon.className = "vicon";
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14"><path class="i-play" d="M4 2.5v11l9-5.5z"/><path class="i-pause" d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>';
      b.appendChild(icon);
      var base = (b.getAttribute("aria-label") || "").replace(/，按下可暫停或播放$/, "");
      function sync() {
        var playing = !v.paused;
        b.classList.toggle("is-playing", playing);
        b.setAttribute("aria-label", base + "，" + (playing ? "暫停影片" : "播放影片"));
      }
      v.addEventListener("play", sync);
      v.addEventListener("pause", sync);
      sync();
      b.addEventListener("click", function () {
        v._manual = true;
        if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
    });
  }
  function init() {
    bindToggles();
    if (!canObserve) return;

    var reveals = document.querySelectorAll(".sec-head, .path, .bars, .ba");
    document.querySelectorAll(".bars, .ba").forEach(function (group) {
      group.querySelectorAll(".fill").forEach(function (fill, i) {
        fill.style.transitionDelay = (i * 60) + "ms";
      });
    });

    var revealObserver = new IntersectionObserver(function (entries) {
      if (preference.matches) return;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        entry.target.classList.add("is-in");
      });
    });

    var videos = document.querySelectorAll("video[data-inview-play]");
    var videoObserver = new IntersectionObserver(function (entries) {
      if (preference.matches) return;
      entries.forEach(function (entry) {
        var video = entry.target;
        if (video._manual) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          var play = video.play();
          if (play && play.catch) play.catch(function () {});
        } else if (!video.paused) {
          video.pause();
        }
      });
    }, { threshold: [0, 0.5, 1] });

    videos.forEach(function (video) {
      video.muted = true;
      ["pointerdown", "keydown", "touchstart"].forEach(function (event) {
        video.addEventListener(event, function () {
          video._manual = true;
          videoObserver.unobserve(video);
        }, { passive: true });
      });
    });

    function syncPreference() {
      if (preference.matches) {
        root.classList.remove("js-motion");
        revealObserver.disconnect();
        videoObserver.disconnect();
        videos.forEach(function (video) {
          if (!video._manual && !video.paused) video.pause();
        });
        return;
      }

      // Leave already visible content in its final state when motion is re-enabled.
      if (!root.classList.contains("js-motion")) {
        reveals.forEach(function (element) {
          if (element.getClientRects().length && element.getBoundingClientRect().top < window.innerHeight) {
            element.classList.add("is-in");
          }
        });
      }
      root.classList.add("js-motion");
      reveals.forEach(function (element) {
        if (!element.classList.contains("is-in")) revealObserver.observe(element);
      });
      videos.forEach(function (video) {
        if (!video._manual) videoObserver.observe(video);
      });
    }

    preference.addEventListener("change", syncPreference);
    syncPreference();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
