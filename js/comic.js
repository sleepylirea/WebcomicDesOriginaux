// Moteur commun aux pages de chaque histoire. Les textes se modifient dans translations.json.
(() => {
  // L'adresse fournit l'histoire et ?lang=FR, ENG ou ESP ; le catalogue fournit leurs donnees.
  const siteRoot = new URL("../", document.currentScript.src);
  const relativePath = decodeURIComponent(location.pathname).slice(decodeURIComponent(siteRoot.pathname).length);
  const [storyId] = relativePath.split("/");
  const story = window.webcomicCatalogue?.stories.find((entry) => entry.id === storyId);
  const languageCode = new URL(location.href).searchParams.get("lang");
  const language = story?.languages.find((entry) => entry.code === languageCode) || story?.languages[0];
  // Libelles des boutons communs au site, distincts des textes propres a chaque histoire.
  const translations = {
    fr: {
      navigation: ["CHAPITRES", "\u00c0 PROPOS", "PERSONNAGES"],
      controls: ["Premier chapitre", "Chapitre pr\u00e9c\u00e9dent", "Chapitre suivant", "Dernier chapitre"],
      empty: "Les chapitres arrivent bient\u00f4t.",
      page: "Planche"
    },
    en: {
      navigation: ["CHAPTERS", "ABOUT", "CHARACTERS"],
      controls: ["First chapter", "Previous chapter", "Next chapter", "Last chapter"],
      empty: "Chapters are coming soon.",
      page: "Page"
    },
    es: {
      navigation: ["CAP\u00cdTULOS", "ACERCA DE", "PERSONAJES"],
      controls: ["Primer cap\u00edtulo", "Cap\u00edtulo anterior", "Cap\u00edtulo siguiente", "\u00daltimo cap\u00edtulo"],
      empty: "Los cap\u00edtulos llegar\u00e1n pronto.",
      page: "P\u00e1gina"
    }
  };

  if (!story || !language) {
    const container = document.querySelector("#showComic, .alpha, .writeHeader");
    if (container) container.textContent = "Catalogue indisponible. Actualisez la biblioth\u00e8que.";
    return;
  }

  const text = translations[language.locale] || translations.en;
  const content = language.content || {};
  document.documentElement.lang = language.locale;
  const chapters = language.chapters;
  // Le nom ch0, ch1... reste stable quand on ajoute un chapitre entre deux autres.
  const request = new URL(location.href).searchParams.get("chapter");
  const requestedIndex = chapters.findIndex((chapter) => chapter.id === request);
  const legacyIndex = /^\d+$/.test(request || "") ? Number(request) : 0;
  const chapterIndex = requestedIndex >= 0 ? requestedIndex : (legacyIndex < chapters.length ? legacyIndex : 0);

  function assetUrl(path) {
    return new URL(path.split("/").map(encodeURIComponent).join("/"), siteRoot).href;
  }

  // Chaque lien conserve la langue et le mode clair/sombre, y compris en ouverture locale.
  function pageUrl(name, chapter) {
    const url = new URL(assetUrl(`${story.id}/html/${name}`));
    url.searchParams.set("lang", language.code);
    if (chapter) url.searchParams.set("chapter", chapter.id);
    url.searchParams.set("theme", document.documentElement.dataset.theme || "light");
    return url.href;
  }

  function dateLabel(date) {
    if (!date) return "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
    const parsed = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) return date;
    return new Intl.DateTimeFormat(language.locale, { dateStyle: "long", timeZone: "UTC" }).format(parsed);
  }

  function renderHeader() {
    const container = document.querySelector(".writeHeader");
    if (!container) return;
    const header = document.createElement("header");
    header.className = "comic-header";
    const home = document.createElement("a");
    home.href = pageUrl("archive.html");
    const logo = document.createElement("img");
    logo.src = assetUrl(story.image);
    logo.alt = story.title;
    home.appendChild(logo);
    const navigation = document.createElement("div");
    navigation.id = "nav";
    ["archive.html", "about.html", "characters.html"].forEach((name, index) => {
      if (index > 0) navigation.appendChild(document.createTextNode(" | "));
      const link = document.createElement("a");
      link.href = pageUrl(name);
      link.textContent = text.navigation[index];
      navigation.appendChild(link);
    });
    header.append(home, navigation);
    container.replaceChildren(header);
  }

  // La liste vient des dossiers detectes par Build-Catalog.ps1, pas d'une liste saisie ici.
  function renderArchive() {
    const container = document.querySelector(".alpha");
    if (!container) return;
    if (!chapters.length) {
      const message = document.createElement("p");
      message.textContent = text.empty;
      container.appendChild(message);
      return;
    }
    const table = document.createElement("table");
    table.className = "archiveTable";
    const body = table.createTBody();
    chapters.forEach((chapter) => {
      const row = body.insertRow();
      row.className = "archiveRow";
      const thumbnail = document.createElement("img");
      thumbnail.src = assetUrl(chapter.thumbnail);
      thumbnail.alt = "";
      thumbnail.className = "archiveCellThumb";
      thumbnail.width = 64;
      thumbnail.height = 64;
      row.insertCell().appendChild(thumbnail);
      const title = row.insertCell();
      title.className = "archiveCellTitle leftAlignTableText";
      const link = document.createElement("a");
      link.href = pageUrl("reader.html", chapter);
      link.textContent = chapter.name;
      title.appendChild(link);
      const date = row.insertCell();
      date.className = "archiveCellDate";
      date.textContent = dateLabel(chapter.date);
      row.addEventListener("click", (event) => {
        if (!event.target.closest("a")) location.assign(link.href);
      });
    });
    container.appendChild(table);
  }

  function renderNavigation(container) {
    const navigation = document.createElement("div");
    navigation.className = "comicNav";
    const targets = [0, chapterIndex - 1, chapterIndex + 1, chapters.length - 1];
    const icons = ["first", "prev", "next", "last"];
    targets.forEach((target, index) => {
      if (target < 0 || target >= chapters.length || target === chapterIndex) return;
      const link = document.createElement("a");
      link.href = pageUrl("reader.html", chapters[target]);
      link.title = text.controls[index];
      const image = document.createElement("img");
      image.src = assetUrl(`${story.id}/img/comicnav/nav_${icons[index]}.png`);
      image.alt = text.controls[index];
      link.appendChild(image);
      navigation.appendChild(link);
    });
    container.replaceChildren(navigation);
  }

  function renderReader() {
    const container = document.querySelector("#showComic");
    if (!container) return;
    if (!chapters.length) {
      container.textContent = text.empty;
      return;
    }
    const chapter = chapters[chapterIndex];
    const title = document.createElement("h1");
    title.textContent = chapter.name;
    container.querySelector(".writePageTitle").replaceChildren(title);
    container.querySelectorAll(".writeNav").forEach(renderNavigation);
    const artwork = document.createElement("div");
    artwork.className = "comicPage";
    // Les images sont deja triees dans le catalogue et s'affichent sans espace entre les planches.
    chapter.files.forEach((file, index) => {
      const image = document.createElement("img");
      image.src = assetUrl(`${chapter.folder}/${file}`);
      image.alt = `${chapter.name} - ${text.page} ${index + 1}`;
      image.decoding = "async";
      artwork.appendChild(image);
    });
    let page = artwork;
    if (chapterIndex < chapters.length - 1) {
      page = document.createElement("a");
      page.href = pageUrl("reader.html", chapters[chapterIndex + 1]);
      page.appendChild(artwork);
    }
    container.querySelector(".writePageClickable").replaceChildren(page);
    document.title = `${story.title} | ${chapter.name}`;
    document.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.target.closest("input, textarea, select, button, [contenteditable]")) return;
      const key = event.key.toLowerCase();
      let target = chapterIndex;
      if (key === "arrowright" || key === "d") target++;
      if (key === "arrowleft" || key === "a") target--;
      if (target !== chapterIndex && target >= 0 && target < chapters.length) {
        event.preventDefault();
        location.assign(pageUrl("reader.html", chapters[target]));
      }
      if (key === "w") window.scrollBy({ top: -30 });
      if (key === "s") window.scrollBy({ top: 30 });
    });
  }

  // data-text="summary" dans le HTML recoit la valeur "summary" de la langue choisie.
  // textContent affiche du texte simple : ne pas mettre de balises HTML dans les traductions.
  function renderContent() {
    document.querySelectorAll("[data-text]").forEach((element) => {
      element.textContent = content[element.dataset.text] || "";
    });
    const pageTitle = document.querySelector(".subPage h1");
    if (pageTitle) document.title = `${story.title} | ${pageTitle.textContent}`;
    const characters = document.querySelector(".charTable");
    if (characters) {
      const body = characters.createTBody();
      (content.characters || []).forEach((character) => {
        const cell = body.insertRow().insertCell();
        const image = document.createElement("img");
        image.src = assetUrl(`${story.id}/${character.image}`);
        image.alt = character.name;
        image.className = "rightPic";
        const heading = document.createElement("h2");
        heading.textContent = character.name;
        cell.append(image, document.createElement("br"), heading);
        character.paragraphs.forEach((paragraph) => {
          const element = document.createElement("p");
          element.textContent = paragraph;
          cell.appendChild(element);
        });
      });
    }
    const back = document.querySelector(".backToArchive a");
    if (back) {
      back.href = pageUrl("archive.html");
      back.querySelector("img").alt = text.navigation[0];
    }
  }

  // Chaque fonction n'agit que si son conteneur existe : ce script sert donc a toutes les rubriques.
  renderContent();
  renderHeader();
  renderArchive();
  renderReader();
})();