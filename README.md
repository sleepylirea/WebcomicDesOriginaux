Site pour moi et mon amie   
URL : https://sleepylirea.github.io/WebcomicDesOriginaux/   

# La bibliotheque des webcomics

## Pour commencer

Pour ajouter des dessins, utiliser les dossiers de chapitres. Pour changer
un resume ou une fiche personnage, utiliser `translations.json` dans le
dossier de l'histoire. Pour changer les couleurs ou la disposition,
utiliser le fichier `style.css` de la page concernee.

Apres un changement de dessins ou de JSON, lancer **Actualiser la bibliotheque.cmd**
puis recharger la page dans le navigateur. Un changement de HTML ou de CSS
demande seulement de recharger la page.

## Organisation

```text
Webcomic/
  index.html                       Accueil : choix de l'histoire
  style.css                        Apparence de la bibliotheque
  Actualiser la bibliotheque.cmd    Actualisation locale en double-clic
  js/
    library.js                     Affichage de la bibliotheque
    comic.js                       Lecteur et archives communs
    theme.js                       Mode clair / sombre commun
    catalogue.js                   Genere automatiquement : ne pas modifier
  tools/
    Build-Catalog.ps1              Lecture des dossiers et generation
    Test-Catalog.ps1               Tests automatiques du generateur
  .github/workflows/
    pages.yml                      Publication automatique sur GitHub
  Elegy-of-Blood/
    html/
      index.html                   Bandeau, langues et son
      about.html                   Presentation commune aux langues
      archive.html                 Liste des chapitres commune
      characters.html              Personnages communs aux langues
      reader.html                  Lecteur commun aux langues
    story.json                     Informations de l'histoire
    translations.json              Textes regroupes par langue
    style.css                      Apparence de cette histoire
    img/                           Logo, motif et autres ressources
    fonts/                         Police de caracteres
    FR/
      ch0/                         Images et informations du chapitre 0
    ENG/                           Meme organisation, version anglaise
    ESP/                           Meme organisation, version espagnole
```

Les anciens dossiers `shared` et `generated` sont regroupes dans `js`.
Les scripts de la bibliotheque et du mode sombre y sont ranges egalement.
Le dossier `img` propre a l'histoire reste distinct des planches traduites.
Chaque histoire range ses pages dans son propre sous-dossier `html`.
L'accueil de la bibliotheque reste dans `index.html`, a la racine.
Les styles, scripts, images et JSON restent a leur emplacement d'origine.

## Ajouter un chapitre, sans programmer

1. Ouvrir `Elegy-of-Blood/FR` pour la version francaise.
2. Creer un dossier, par exemple `ch3`.
3. Y deposer les images dans l'ordre voulu : `pg1.png`, `pg2.png`, etc.
4. Sur votre ordinateur, double-cliquer sur **Actualiser la bibliotheque.cmd**.
5. Ouvrir `index.html` pour verifier le resultat.

Sur GitHub, deposer les images dans le meme emplacement et enregistrer les
changements. La publication actualise automatiquement le catalogue :
pas besoin de lancer le fichier CMD ni de modifier une liste d'images.

Pour une traduction, faire de meme dans `ENG` ou `ESP`.
Un chapitre n'apparait que dans les langues ou il contient des images.
Garder le meme nom de dossier pour les traductions du meme chapitre.

## Regles simples pour les images

- Formats reconnus : PNG, JPG, JPEG, WEBP, GIF et AVIF.
- Tri naturel : `pg2` vient avant `pg10`, et `ch2` avant `ch10`.
- Un dossier de chapitre donne une lecture continue de toutes ses images.
- Pour ajouter une planche, deposer simplement son fichier dans le dossier.
- Les dossiers vides restent invisibles : ils peuvent attendre vos dessins.
- Une miniature est prise dans la premiere planche, sans creer de copie.
- `cover`, `thumb` et `thumbnail` sont reserves aux miniatures, pas aux planches.
- Eviter les noms qui ne different que par leurs majuscules/minuscules.

Les adresses generees utilisent le nom du dossier du chapitre : ajouter un
chapitre intermediaire ne change pas les liens existants. Ne pas renommer
un dossier deja publie sans penser aux liens partages.

## Personnaliser un chapitre : facultatif

Sans aucun fichier supplementaire, `ch3` sera affiche comme "Chapitre 3".
Pour personnaliser son titre ou sa date, ajouter un fichier `chapter.json`
dans ce dossier. Exemple :

```json
{
  "title": "Le premier voyage",
  "date": "2026-10-22"
}
```

Chaque propriete est facultative. La date est au format annee-mois-jour,
puis affichee dans la langue de la page.
Pour cacher un chapitre non termine, ajouter `"published": false`.
Pour choisir une miniature, ajouter `"thumbnail": "thumb.png"` et deposer
cette image dans le meme dossier. Une erreur dans ce fichier bloque la
publication avec un message, au lieu de publier une liste incomplete.

## Mettre en ligne sur GitHub Pages

1. Creer un depot GitHub public pour utiliser Pages gratuitement.
2. Mettre **le contenu de Webcomic a la racine du depot**, avec `index.html`,
  `Elegy-of-Blood`, `js`, `tools` et le dossier `.github`.
3. Utiliser une branche appelee `main` ou `master`.
4. Dans **Settings > Pages > Build and deployment > Source**, choisir
   **GitHub Actions**.
5. Dans **Actions**, lancer "Publier les webcomics" si necessaire.

Chaque nouvel envoi sur la branche principale teste le generateur, lit les
dossiers, regenere le catalogue et publie le site. Attendre la fin du
workflow avant de verifier le site en ligne. Le generateur fonctionne
aussi si Pages est publie sous `nom.github.io/nom-du-depot/`.
L'accueil se trouve a `nom.github.io/nom-du-depot/`
(ou `nom.github.io/` pour un depot de site personnel).

La configuration est preparee dans `.github/workflows/pages.yml`.
La publication reelle doit etre activee dans votre depot GitHub ; aucun
depot ni compte n'a ete cree ou modifie par ces changements locaux.

## A quoi sert pages.yml ?

Ce fichier contient les instructions de GitHub Actions, pas le contenu
affiche aux visiteurs. Lors d'un envoi sur `main` ou `master`, GitHub :

1. Recupere les fichiers du depot.
2. Teste le generateur sur des exemples temporaires.
3. Relit les chapitres dans les dossiers de langue et actualise `js/catalogue.js`.
4. Prepare puis publie le site sur GitHub Pages.

Si les tests ou la generation echouent, cette publication s'arrete.
On peut aussi lancer la publication manuellement dans l'onglet Actions.
Ce fichier ne change rien lorsque vous ouvrez le site sur votre ordinateur.

## Pourquoi garder certains dossiers ?

- `.github/workflows` : cet emplacement est impose par GitHub pour detecter
  la publication, meme s'il n'y a qu'un seul fichier dedans.
- `js` : tous les scripts du site sont regroupes ici, y compris le catalogue
  automatique. Cela evite plusieurs dossiers contenant chacun un script.
- `tools` : les deux outils de preparation ne sont pas des scripts du navigateur.
- `fonts` et `img/music` : ils classent les polices et la musique de l'histoire,
  meme si une seule ressource est utilisee pour le moment.
- `FR/ch0`, `ENG/ch0`, `ESP/ch0` : chaque chapitre garde ses propres images
  et metadonnees. Le niveau intermediaire `img-comic` a ete supprime.

## Modifier les textes et traductions

Il n'y a qu'une page HTML par rubrique dans `Elegy-of-Blood/html`.
La langue est indiquee dans l'adresse, par exemple `about.html?lang=ENG`.
Le choix d'une autre langue conserve la rubrique ouverte.

Modifier `Elegy-of-Blood/translations.json` pour les titres, resumes,
informations d'auteure et fiches des personnages. Les blocs `FR`, `ENG`
et `ESP` correspondent aux trois langues. Les textes peuvent contenir
directement des accents. Garder les guillemets, virgules et crochets.
Ce fichier contient des donnees, pas du code a programmer.

Les noms a gauche des deux-points sont des reperes : ne pas les traduire.
Modifier surtout le texte entre guillemets a droite. Voici les principaux :

| Repere | Texte utilise |
| --- | --- |
| `aboutTitle` | Titre de la rubrique A propos |
| `summaryTitle` et `summary` | Sous-titre et texte du resume |
| `authorTitle` et `author` | Libelle et nom de l'auteure |
| `charactersTitle` | Titre de la rubrique Personnages |
| `characters` | Liste des fiches personnages |
| `name`, `image`, `paragraphs` | Nom, chemin du portrait et liste de paragraphes d'une fiche |
| `archiveTitle` et `archiveOrder` | Titres de la liste des chapitres |

Un JSON doit garder ses guillemets doubles, ses virgules entre les elements
et ses crochets. Pas de virgule apres le dernier element. Pour ecrire un
guillemet double dans un texte, utiliser `\"`. Les apostrophes ordinaires
et les accents s'ecrivent normalement. Chaque element de `paragraphs`
devient un paragraphe ; ne pas ajouter de balises HTML pour le mettre en forme.

Les fichiers JSON n'acceptent pas les commentaires : les explications sont
donc dans ce guide, pas dans les donnees. Les commentaires des autres
fichiers (`<!-- ... -->` en HTML, `/* ... */` en CSS, `// ...` en JavaScript,
`# ...` en PowerShell et YAML, `rem ...` en CMD) ne s'affichent pas sur le site.

Apres une modification, actualiser la bibliotheque en double-clic pour
tester en local. Sur GitHub, le catalogue est actualise automatiquement.
Les traductions sont incluses dans le catalogue pour que les pages
fonctionnent aussi sans serveur, en ouvrant les fichiers HTML directement.

## Ou modifier quoi ?

| Emplacement | Role |
| --- | --- |
| `Elegy-of-Blood/FR/chN/` | Dessins francais d'un chapitre |
| `Elegy-of-Blood/story.json` | Titre, auteure, image et langues de l'histoire |
| `Elegy-of-Blood/translations.json` | Textes de presentation et personnages, par langue |
| `Elegy-of-Blood/html/about.html` | Mise en page commune de la presentation |
| `Elegy-of-Blood/html/characters.html` | Mise en page commune des personnages |
| `Elegy-of-Blood/style.css` | Apparence propre a l'histoire |
| `style.css` | Apparence de la bibliotheque |
| `js/library.js` | Affichage des histoires dans la bibliotheque |
| `js/comic.js` | Lecteur, archives et navigation communs |
| `js/theme.js` | Mode sombre commun |
| `tools/Build-Catalog.ps1` | Detection des histoires, chapitres et images |
| `js/catalogue.js` | Resultat automatique : ne pas modifier a la main |

Les anciens dossiers `FR/js`, `ENG/js` et `ESP/js` ne sont plus utilises.
Il n'y a plus de `comic_settings.js` ni de tableau `files` a remplir.

## Ajouter une autre histoire

Copier la structure d'Elegy of Blood dans un nouveau dossier au meme niveau,
remplacer les images et les textes, puis modifier son `story.json`.
Le nom de ce dossier devient son identifiant : choisir un nom stable.
Le sous-dossier `html` est copie avec les ressources de l'histoire.
Adapter le titre et les langues du bandeau dans `Nom-du-dossier/html/index.html`.
L'actualisation detecte les dossiers contenant `story.json` et les ajoute
a la bibliotheque. Le moteur et le mode sombre restent partages.

## Pour la maintenance

Le site reste statique et s'ouvre en local, sans serveur ni installation.
Le double-clic utilise PowerShell fourni avec Windows ; GitHub Actions
utilise PowerShell sur son propre environnement de construction.
Les tests du generateur se lancent avec `./tools/Test-Catalog.ps1`.
Ils utilisent uniquement un dossier temporaire, jamais les vrais dessins.

Le mode sombre et le fond particulier d'Elegy of Blood sont conserves.
Les planches et portraits ne sont pas filtres.

En cas d'erreur JSON, la fenetre d'actualisation indique le fichier a corriger.
Le catalogue ne doit pas etre corrige directement : modifier le JSON source
puis relancer l'actualisation. Les fichiers dans `tools` et les scripts dans
`js` expliquent leur fonctionnement par des commentaires en francais ; il
n'est pas necessaire de les modifier pour ajouter un chapitre ou changer un resume.
