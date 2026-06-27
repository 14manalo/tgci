/**
 * TGCI Shared Utilities
 *
 * Consolidates JS behaviour that was copy-pasted across every page:
 *  - Navbar scroll (add/remove .scrolled class)
 *  - Mobile menu toggle
 *  - Scroll-reveal via IntersectionObserver
 *  - "Get Involved" dropdown-arrow handler
 *
 * Usage: <script src="assets/js/shared.js"></script>
 * All hooks attach automatically on DOMContentLoaded.
 */

(function () {
  "use strict";

  /* -------------------------------------------------------
     NAVBAR SCROLL — adds .scrolled when page is scrolled
     ------------------------------------------------------- */
  function initNavbarScroll() {
    var navbar = document.querySelector(".navbar");
    if (!navbar) return;

    window.addEventListener("scroll", function () {
      navbar.classList.toggle("scrolled", window.scrollY > 50);
    });
  }

  /* -------------------------------------------------------
     MOBILE MENU TOGGLE — opens/closes the nav dropdown
     ------------------------------------------------------- */
  function initMobileMenu() {
    var menuBtn = document.getElementById("menu-btn");
    var navMenu = document.getElementById("nav-menu");
    if (!menuBtn || !navMenu) return;

    menuBtn.addEventListener("click", function () {
      navMenu.classList.toggle("active");
    });

    var links = navMenu.querySelectorAll("a");
    links.forEach(function (link) {
      link.addEventListener("click", function () {
        navMenu.classList.remove("active");
      });
    });
  }

  /* -------------------------------------------------------
     REVEAL OBSERVER — fades in elements as they scroll into view
     Supports both .active and .show class names used across pages.
     @param {string} selector  – CSS selector for target elements
                                 (default: ".reveal")
     @param {string} className – class to add (default: "active")
     ------------------------------------------------------- */
  function initRevealObserver(selector, className) {
    selector = selector || ".reveal";
    className = className || "active";

    var elements = document.querySelectorAll(selector);
    if (!elements.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add(className);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* -------------------------------------------------------
     DROPDOWN ARROW — "Get Involved" sub-menu toggle
     ------------------------------------------------------- */
  function initDropdownArrow() {
    var dropdownArrow = document.querySelector(".dropdown-arrow");
    var dropdownMenu = document.querySelector(".dropdown-menu");
    if (!dropdownArrow || !dropdownMenu) return;

    dropdownArrow.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      dropdownMenu.classList.toggle("show");
      dropdownArrow.classList.toggle("active");
    });

    dropdownMenu.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    document.addEventListener("click", function () {
      dropdownMenu.classList.remove("show");
      dropdownArrow.classList.remove("active");
    });
  }

  /* -------------------------------------------------------
     AUTO-INIT on DOMContentLoaded
     ------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNavbarScroll();
    initMobileMenu();
    initRevealObserver();
    initDropdownArrow();
  });

  /* Expose helpers so pages can call them with custom selectors */
  window.TGCI = window.TGCI || {};
  window.TGCI.initRevealObserver = initRevealObserver;
})();
