// Mode clair/sombre commun. Les couleurs elles-memes se reglent dans les fichiers CSS.
(() => {
  const storageKey = "webcomic-theme";

  // Certains navigateurs limitent le stockage des fichiers locaux : les liens prennent le relais.
  function savedTheme() {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  }

  function rememberTheme(theme) {
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      return;
    }
  }

  function setTheme(theme) {
    const currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = currentTheme;
    document.documentElement.style.colorScheme = currentTheme;
    rememberTheme(currentTheme);

    const toggle = document.getElementById("darkMode");
    if (toggle) toggle.checked = currentTheme === "dark";

    if (location.protocol === "file:" || new URL(location.href).searchParams.has("theme")) {
      try {
        const url = new URL(location.href);
        url.searchParams.set("theme", currentTheme);
        history.replaceState(null, "", url);
      } catch {
        rememberTheme(currentTheme);
      }
    }

    // Appliquer aussi le choix a la page affichee dans le cadre de lecture.
    document.querySelectorAll("iframe").forEach((frame) => {
      try {
        frame.contentWindow.webcomicTheme?.set(currentTheme);
      } catch {
        return;
      }
    });
  }

  const requestedTheme = new URL(location.href).searchParams.get("theme");
  let inheritedTheme = null;
  try {
    if (window.parent !== window) {
      inheritedTheme = window.parent.document.documentElement.dataset.theme;
    }
  } catch {
    inheritedTheme = null;
  }

  // Priorite : cadre parent, adresse, choix memorise, puis mode clair par defaut.
  window.webcomicTheme = { set: setTheme };
  setTheme(inheritedTheme || requestedTheme || savedTheme() || "light");

  // Transmettre le theme aux autres pages du site sans modifier les liens externes.
  function prepareLink(event) {
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.endsWith(".html")) return;
    url.searchParams.set("theme", document.documentElement.dataset.theme);
    link.href = url.href;
  }

  document.addEventListener("click", prepareLink, true);
  document.addEventListener("auxclick", prepareLink, true);
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) setTheme(event.newValue);
  });

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("darkMode");
    if (toggle) {
      toggle.checked = document.documentElement.dataset.theme === "dark";
      toggle.addEventListener("change", () => setTheme(toggle.checked ? "dark" : "light"));
    }

    document.querySelectorAll("iframe[src]").forEach((frame) => {
      const url = new URL(frame.getAttribute("src"), location.href);
      if (url.origin !== location.origin) return;
      url.searchParams.set("theme", document.documentElement.dataset.theme);
      frame.src = url.href;
    });
  });
})();