/* Houston Field Arc: mobile hamburger menu and desktop Services dropdown.
   Without this file the hamburger button stays hidden and the footer links still reach every page, and on desktop
   the Services dropdown still opens on hover or keyboard focus (CSS only). */
(function () {
  "use strict";
  var nav = document.getElementById("nav");
  if (!nav) return;
  nav.classList.add("nav-enhanced");

  var mobileQuery = window.matchMedia("(max-width: 860px)");

  /* ---------- Mobile menu ---------- */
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

  /* ---------- Desktop Services dropdown ---------- */
  var drop = nav.querySelector(".nav-drop");
  var dropBtn = drop && drop.querySelector(".nav-drop-btn");
  var hoverTimer = null;

  function dropOpen() { return !!drop && drop.classList.contains("is-open"); }
  function setDrop(open) {
    if (!drop || !dropBtn) return;
    drop.classList.toggle("is-open", open);
    dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (drop && dropBtn) {
    dropBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      // Opened by hover already: a click keeps it open rather than snapping shut.
      if (drop.matches(":hover") && !dropOpen()) { setDrop(true); return; }
      setDrop(!dropOpen());
    });
    dropBtn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setDrop(true);
        var first = drop.querySelector(".nav-drop-menu a");
        if (first) first.focus();
      }
    });
    // Only a real mouse opens on hover; touch taps fire pointer events too.
    drop.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(hoverTimer);
      setDrop(true);
    });
    drop.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      hoverTimer = setTimeout(function () {
        // Keep it open only while keyboard focus is on a link inside the menu.
        if (!drop.querySelector(".nav-drop-menu").contains(document.activeElement)) setDrop(false);
      }, 150);
    });
    drop.addEventListener("focusout", function (e) {
      if (!drop.contains(e.relatedTarget) && !drop.matches(":hover")) setDrop(false);
    });
    drop.addEventListener("click", function (e) {
      if (e.target.closest("a")) setDrop(false);
    });
  }

  /* ---------- Escape and outside tap ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (menuOpen()) { setMenu(false); toggle.focus(); }
    if (dropOpen()) {
      var hadFocus = drop.contains(document.activeElement);
      setDrop(false);
      if (hadFocus) dropBtn.focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (menuOpen() && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    if (dropOpen() && !drop.contains(e.target)) setDrop(false);
  });

  /* Close the mobile menu if the window grows to desktop width. */
  var onChange = function () { if (!mobileQuery.matches) setMenu(false); };
  if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", onChange);
  else if (mobileQuery.addListener) mobileQuery.addListener(onChange);
})();
