// Home (approved by Jochi on 4 dec 2026): the spots in Sudo's room.
// The texts come from the page (<script type="application/json" id="hn-data">, written by scripts/web.py).
(function () {
  var room = document.getElementById("hn-room"), data = document.getElementById("hn-data");
  if (!room || !data) return;
  var D = JSON.parse(data.textContent), spots = D.spots, seen = {}, nSeen = 0;
  var sheet = document.getElementById("hn-sheet"), count = document.getElementById("hn-count");
  var k = document.getElementById("hn-k"), t = document.getElementById("hn-t"), p = document.getElementById("hn-p"), a = document.getElementById("hn-a");
  var last = null;

  spots.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "hn-spot"; b.dataset.id = s.id;
    b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "hn-sheet"); b.setAttribute("aria-label", s.k + ": " + s.tag);
    b.style.cssText = "left:" + (s.x - s.w / 2) + "%;top:" + (s.y - s.h / 2) + "%;width:" + s.w + "%;height:" + s.h + "%";
    b.innerHTML = '<span class="hn-dot" aria-hidden="true"></span><span class="hn-tag" aria-hidden="true"></span>';
    b.lastChild.textContent = s.tag;
    room.insertBefore(b, sheet);
  });

  function open(id, btn) {
    var s = spots.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    last = btn;
    if (!seen[id]) { seen[id] = 1; nSeen++; count.textContent = nSeen; }
    if (s.toggle) room.classList.toggle("dark");
    var lightsOn = s.toggle && !room.classList.contains("dark");
    room.querySelectorAll(".hn-spot").forEach(function (b) { b.setAttribute("aria-expanded", String(b.dataset.id === id)); });
    k.textContent = s.k;
    t.textContent = lightsOn ? D.lampOn[0] : s.t;
    p.textContent = lightsOn ? D.lampOn[1] : s.p;
    if (s.href) {
      var ext = /^https?:/.test(s.href);
      a.hidden = false; a.href = s.href; a.textContent = s.label + (ext ? " ↗" : " ↓");
      if (ext) { a.target = "_blank"; a.rel = "noopener"; } else { a.removeAttribute("target"); a.removeAttribute("rel"); }
    } else {
      a.hidden = true;
    }
    sheet.hidden = false;
    requestAnimationFrame(function () { sheet.classList.add("on"); });
  }

  function close() {
    if (sheet.hidden) return;
    sheet.classList.remove("on");
    room.querySelectorAll(".hn-spot").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    setTimeout(function () { if (!sheet.classList.contains("on")) sheet.hidden = true; }, 350);
    if (last) last.focus();
  }

  room.addEventListener("click", function (e) { var b = e.target.closest(".hn-spot"); if (b) open(b.dataset.id, b); });
  document.getElementById("hn-x").addEventListener("click", close);
  a.addEventListener("click", function () { if (a.getAttribute("href").charAt(0) === "#") { last = null; close(); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  // gentle 3D tilt that follows the pointer (off with reduced motion and on touch)
  if (window.matchMedia && matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
    room.addEventListener("pointermove", function (e) {
      var r = room.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      room.style.transform = "rotateY(" + (x * 6) + "deg) rotateX(" + (-y * 6) + "deg)";
    });
    room.addEventListener("pointerleave", function () { room.style.transform = ""; });
  }
})();
