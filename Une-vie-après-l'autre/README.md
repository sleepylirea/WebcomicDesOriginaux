# Elegy of Blood

## Ouvrir le site

Ouvrir `html/index.html` dans un navigateur. Cette page contient le choix des
langues, la musique et le cadre qui affiche les pages de la langue choisie.
Le site reste statique : aucune installation ni compilation necessaire.

## Modifier l'apparence

Tous les styles sont dans `style.css`. Les variables au debut du fichier
permettent de modifier les principaux reglages :

| Variable | Utilisation |
| --- | --- |
| `--text-size` | Taille du texte courant |
| `--title-size` | Taille des grands titres |
| `--subtitle-size` | Taille des sous-titres |
| `--content-width` | Largeur maximale des pages de presentation |
| `--comic-width` | Largeur maximale de lecture en paysage |

Les tailles de texte sont en `rem`, par rapport aux preferences du navigateur.
Les images gardent leurs proportions et ne depassent pas leur conteneur.

Les deux blocs `@media` en fin de fichier changent la disposition selon
`orientation: portrait` ou `orientation: landscape`, sans seuil en pixels.
L'orientation correspond a la zone d'affichage, pas au type d'appareil.
En portrait, les dates passent sous les titres dans les archives et les
portraits des personnages passent au-dessus de leurs fiches. En paysage,
les archives restent en colonnes et les portraits sont places a cote du texte.

Exception pour A propos : l'image reste toujours a droite, meme en portrait.
Le resume et l'auteure sont centres dans la colonne a gauche de l'image.
La classe `aboutPage` definit cette grille et `aboutIllustration` l'image.
Sa largeur est limitee a 38 % de la zone disponible et a 12.5rem (environ
200 pixels avec les preferences habituelles du navigateur).

Ne pas remettre de styles directement sur les images dans les pages HTML :
utiliser `aboutIllustration` pour A propos et `rightPic` pour les personnages.
Le bandeau de langues occupe sa hauteur naturelle ; le cadre de lecture
remplit l'espace restant, sans decalage fixe a recalculer.
Le bandeau disparait en descendant dans la page et reapparait des que
vous remontez. Il revient aussi en haut et lors d'un changement de page.
La case "Son" active ou coupe la musique des rubriques ; les planches
restent silencieuses pendant la lecture.

## Mode sombre

Le choix se fait avec la case "Mode sombre" en haut a droite de la
bibliotheque. Il est memorise dans le navigateur et transmis aux histoires,
aux liens de navigation et au cadre de lecture, y compris en ouverture locale.

Le fichier `../js/theme.js`, partage avec la bibliotheque, definit
`data-theme="light"` ou `data-theme="dark"` sur la balise `html`.
Il est charge avant le CSS pour appliquer le choix avant l'affichage.
Pour une nouvelle histoire, charger ce meme fichier dans ses pages HTML
en adaptant le chemin relatif, puis definir ses couleurs dans le CSS avec
le selecteur `:root[data-theme="dark"]`.

Les couleurs de la bibliotheque se reglent dans le `style.css` a la racine
de Webcomic. Celles de cette histoire se reglent dans son propre `style.css` :
`--surface`, `--ink`, `--border` et les couleurs de survol.

Le degrade rose d'Elegy of Blood est identique dans les deux modes.
Seul `--motif-filter` recolore le blanc du motif, sans modifier sa
transparence. Les planches, logos et portraits ne sont pas filtres : leurs
couleurs originales sont conservees.

## Modifier le contenu

Le guide pratique pour ajouter des chapitres et publier sur GitHub Pages
est dans [le README de la bibliotheque](../README.md).

Les pages HTML sont communes aux langues, dans `html` :

- `about.html` : presentation et auteure.
- `characters.html` : fiches des personnages.
- `archive.html` : conteneur de la liste des chapitres.
- `reader.html` : conteneur du lecteur.
- `index.html` : bandeau, choix de langue et musique.

Les textes propres a l'histoire sont regroupes dans `translations.json`,
avec un bloc `FR`, `ENG` et `ESP`. Les libelles des boutons et du menu commun
sont dans `../js/comic.js`. Modifier les textes dans le bloc voulu,
puis actualiser la bibliotheque pour les voir en local. Les accents peuvent
etre saisis normalement. Conserver les guillemets et les virgules du JSON.

Chaque dossier `FR`, `ENG` ou `ESP` ne contient plus que les chapitres :
`FR/ch0/`, `FR/ch1/`, etc. Le dossier intermediaire `img-comic` est supprime.
La langue est transmise par l'adresse, par exemple `archive.html?lang=ESP`.
Changer de langue conserve la rubrique ouverte.

Le titre, l'auteure et les langues sont dans `story.json`. La navigation,
les archives et le lecteur sont maintenant partages dans `../js/comic.js`.
Les anciens scripts copies dans chaque langue ont ete retires.

## Ajouter des planches

Ajouter les images dans le dossier du chapitre, puis double-cliquer sur
`Actualiser la bibliotheque.cmd` a la racine de Webcomic pour tester en local.
Sur GitHub, la generation se fait automatiquement pendant la publication.
Il n'y a plus de liste `files` a remplir.

Les dossiers vides ne sont pas publies. Un `chapter.json` facultatif dans
un dossier de chapitre permet de definir titre, date, miniature ou brouillon.

## Verifier une modification

Ouvrir les archives, une fiche personnage et le lecteur dans chaque langue.
Tester une fenetre haute (portrait), puis large (paysage), ainsi que le zoom
du navigateur. Verifier les retours aux archives et le choix de langue.
La musique automatique peut etre bloquee par le navigateur ; ce n'est pas
une erreur de mise en page.