/* gallery.js — click a photo or screenshot to view it larger in a <dialog>.
 * Previous / next buttons and the arrow keys stay within the visible images of one project or gallery.
 * Progressive enhancement: without this script the images simply stay inline. */
(function () {
  "use strict";
  var zooms = Array.prototype.slice.call(document.querySelectorAll("button.zoom[data-full]"));
  if (!zooms.length || typeof HTMLDialogElement === "undefined") return;

  var dlg = document.createElement("dialog");
  dlg.className = "lightbox";
  dlg.setAttribute("aria-label", "放大檢視");
  var img = document.createElement("img");
  img.alt = "";
  var cap = document.createElement("p");
  function btn(cls, label, text) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.setAttribute("aria-label", label);
    b.textContent = text;
    return b;
  }
  var close = btn("lb-close", "關閉", "關閉");
  var prev = btn("lb-prev", "上一張", "‹");
  var next = btn("lb-next", "下一張", "›");
  dlg.appendChild(close);
  dlg.appendChild(prev);
  dlg.appendChild(next);
  dlg.appendChild(img);
  dlg.appendChild(cap);
  document.body.appendChild(dlg);

  var opener = null, current = null, group = null;

  function isVisible(b) {
    if (b.closest("[hidden]") || !b.getClientRects().length || getComputedStyle(b).visibility !== "visible") return false;
    for (var details = b.closest("details"); details; details = details.parentElement.closest("details")) {
      if (!details.open && !details.querySelector(":scope > summary")?.contains(b)) return false;
    }
    return true;
  }

  function visibleImages() {
    var candidates = group ? Array.from(group.querySelectorAll("button.zoom[data-full]")) : [opener];
    var visible = candidates.filter(isVisible);
    prev.hidden = next.hidden = visible.length < 2;
    if (prev.hidden && (document.activeElement === prev || document.activeElement === next)) close.focus();
    return visible;
  }

  function show(b) {
    current = b;
    var src = b.querySelector("img");
    img.src = b.dataset.full;
    img.alt = b.dataset.fullAlt || (src ? src.alt : "");
    var fig = b.closest("figure");
    var fc = fig ? fig.querySelector("figcaption") : null;
    cap.textContent = fc ? fc.textContent : "";
  }
  function step(direction) {
    var visible = visibleImages();
    if (!visible.length) return;
    var index = visible.indexOf(current);
    if (index === -1) index = direction < 0 ? 0 : -1;
    show(visible[(index + direction + visible.length) % visible.length]);
  }

  zooms.forEach(function (b) {
    b.addEventListener("click", function () {
      if (!isVisible(b)) return;
      opener = b;
      group = b.closest("article, [data-gallery]");
      visibleImages();
      show(b);
      dlg.showModal();
      close.focus();
    });
  });
  function closeDlg() { dlg.close(); }
  dlg.addEventListener("close", function () {
    if (opener && isVisible(opener)) opener.focus({ preventScroll: true });
  });
  close.addEventListener("click", closeDlg);
  prev.addEventListener("click", function () { step(-1); });
  next.addEventListener("click", function () { step(1); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });
})();
