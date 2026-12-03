/* ========================================
   Cardiac Assess — Shared JavaScript
   ======================================== */

(function () {
  "use strict";

  // --- Mobile nav toggle (hamburger) ---
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  function closeMobileNav() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navLinks.setAttribute("aria-hidden", "true");
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navLinks.setAttribute("aria-hidden", String(!isOpen));
    });

    // Close the mobile menu when a navigation link is clicked
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileNav);
    });
  }

  // Close the mobile menu on resize when returning to desktop
  window.addEventListener("resize", function () {
    if (window.matchMedia("(min-width: 641px)").matches) {
      closeMobileNav();
    }
  });

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // --- Ready log ---
  document.addEventListener("DOMContentLoaded", function () {
    console.log("Cardiac Health site loaded");
  });
})();
