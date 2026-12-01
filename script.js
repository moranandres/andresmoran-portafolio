/* ==========================================================================
   Portafolio de Andrés Morán — interacciones
   1. Cambio de tema (claro/oscuro) con localStorage y prefers-color-scheme
   2. Menú móvil
   3. Animaciones de aparición con IntersectionObserver
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "theme";

  /* ---------- 1. Tema ---------- */
  function readStoredTheme() {
    try {
      var value = localStorage.getItem(THEME_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      /* Almacenamiento no disponible: el tema solo dura esta visita. */
    }
  }

  var themeButton = document.querySelector("[data-theme-toggle]");
  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeButton) {
      var isDark = theme === "dark";
      themeButton.setAttribute("aria-label", isDark ? "Activar tema claro" : "Activar tema oscuro");
      themeButton.setAttribute("aria-pressed", String(isDark));
    }
  }

  var initialTheme = root.getAttribute("data-theme") ||
    readStoredTheme() ||
    (darkQuery && darkQuery.matches ? "dark" : "light");
  applyTheme(initialTheme);

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      storeTheme(next);
    });
  }

  // Si el usuario nunca eligió un tema, seguimos la preferencia del sistema.
  if (darkQuery) {
    var onSystemChange = function (event) {
      if (!readStoredTheme()) {
        applyTheme(event.matches ? "dark" : "light");
      }
    };
    if (darkQuery.addEventListener) {
      darkQuery.addEventListener("change", onSystemChange);
    } else if (darkQuery.addListener) {
      darkQuery.addListener(onSystemChange);
    }
  }

  /* ---------- 2. Menú móvil ---------- */
  var menuButton = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    nav.classList.toggle("is-open", open);
  }

  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuButton.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (menuButton.getAttribute("aria-expanded") === "true" &&
          !nav.contains(event.target) && !menuButton.contains(event.target)) {
        setMenu(false);
      }
    });

    var desktopQuery = window.matchMedia("(min-width: 768px)");
    var onViewportChange = function (event) {
      if (event.matches) setMenu(false);
    };
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", onViewportChange);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(onViewportChange);
    }
  }

  /* ---------- 3. Animaciones de aparición ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showAll() {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }
})();
