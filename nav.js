/* Houston Field Arc: mobile hamburger menu and desktop dropdowns.
   Without this file the hamburger stays hidden and the footer links still reach every page.
   On desktop, dropdowns still open on hover or keyboard focus before this file runs. */
(function () {
  "use strict";
  var nav = document.getElementById("nav");
  if (!nav) return;
  nav.classList.add("nav-enhanced");

  var mobileQuery = window.matchMedia("(max-width: 860px)");
  var toggle = nav.querySelector(".menu-toggle");
  var menu = document.getElementById("site-menu");

  function menuOpen() { return !!menu && menu.classList.contains("is-open"); }
  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Menu");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenu(!menuOpen());
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }

  var controllers = [];
  Array.prototype.forEach.call(nav.querySelectorAll(".nav-drop"), function (drop) {
    var dropBtn = drop.querySelector(".nav-drop-btn");
    var hoverTimer = null;
    var api = {
      drop: drop,
      dropBtn: dropBtn,
      isOpen: function () { return drop.classList.contains("is-open"); },
      setOpen: function (open) {
        if (!dropBtn) return;
        if (open) {
          controllers.forEach(function (other) {
            if (other !== api && other.isOpen()) other.setOpen(false);
          });
        }
        drop.classList.toggle("is-open", open);
        dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
      }
    };
    if (dropBtn) {
      dropBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (drop.matches(":hover") && !api.isOpen()) { api.setOpen(true); return; }
        api.setOpen(!api.isOpen());
      });
      dropBtn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          api.setOpen(true);
          var first = drop.querySelector(".nav-drop-menu a");
          if (first) first.focus();
        }
      });
      drop.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse") return;
        clearTimeout(hoverTimer);
        api.setOpen(true);
      });
      drop.addEventListener("pointerleave", function (e) {
        if (e.pointerType !== "mouse") return;
        hoverTimer = setTimeout(function () {
          var menuEl = drop.querySelector(".nav-drop-menu");
          if (!menuEl || !menuEl.contains(document.activeElement)) api.setOpen(false);
        }, 150);
      });
      drop.addEventListener("focusout", function (e) {
        if (!drop.contains(e.relatedTarget) && !drop.matches(":hover")) api.setOpen(false);
      });
      drop.addEventListener("click", function (e) {
        if (e.target.closest("a")) api.setOpen(false);
      });
    }
    controllers.push(api);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (menuOpen()) { setMenu(false); if (toggle) toggle.focus(); }
    controllers.forEach(function (c) {
      if (!c.isOpen()) return;
      var hadFocus = c.drop.contains(document.activeElement);
      c.setOpen(false);
      if (hadFocus && c.dropBtn) c.dropBtn.focus();
    });
  });
  document.addEventListener("click", function (e) {
    if (menu && toggle && menuOpen() && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    controllers.forEach(function (c) {
      if (c.isOpen() && !c.drop.contains(e.target)) c.setOpen(false);
    });
  });

  var onChange = function () { if (!mobileQuery.matches) setMenu(false); };
  if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", onChange);
  else if (mobileQuery.addListener) mobileQuery.addListener(onChange);
})();
