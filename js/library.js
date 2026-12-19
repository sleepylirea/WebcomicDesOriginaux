// Le catalogue est genere automatiquement. Ajouter une histoire via son dossier et story.json.
const stories = window.webcomicCatalogue?.stories || [];
const siteRoot = new URL("../", document.currentScript.src);

const storyList = document.getElementById("storyList");
const storyTemplate = document.getElementById("storyTemplate");
const emptyLibrary = document.getElementById("emptyLibrary");
const storyCards = document.createDocumentFragment();

// Une copie du modele HTML par histoire : modifier son apparence dans index.html et style.css.
stories.forEach((story) => {
  const card = storyTemplate.content.cloneNode(true);
  const link = card.querySelector(".story-card");
  const image = card.querySelector(".story-image");

  link.href = new URL(story.href, siteRoot).href;
  link.setAttribute("aria-label", `Lire ${story.title}`);
  image.src = new URL(story.image, siteRoot).href;
  card.querySelector(".story-title").textContent = story.title;
  card.querySelector(".story-author").textContent = story.author;
  card.querySelector(".story-languages").textContent = story.languages.map((language) => language.name).join(" / ");

  storyCards.appendChild(card);
});

storyList.replaceChildren(storyCards);
emptyLibrary.hidden = stories.length > 0;