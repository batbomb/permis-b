# Permis Go

Disponible en français et en néerlandais (bouton NL/FR), thème clair ou sombre. Les textes néerlandais sont dans `tools/content/nl/`.

Site gratuit et statique pour préparer l'examen théorique du permis B (Flandre, en français). Sans compte, sans serveur, utilisable hors connexion.

## Mettre en ligne (gratuit, sans programmer, sur un ordinateur)

1. Créez un compte gratuit sur <https://github.com>.
2. Installez **GitHub Desktop** (<https://desktop.github.com>) et connectez-vous. Le site internet de GitHub refuse plus de 100 fichiers à la fois ; GitHub Desktop n'a pas cette limite.
3. Décompressez `permis-b-belgique.zip`.
4. Dans GitHub Desktop : **File > New repository**, nom `permis-b`, puis **Create repository**.
5. **Repository > Show in Explorer/Finder** : copiez dans ce dossier *tout le contenu* du dossier décompressé (`index.html` doit être à la racine). Le dossier `.github` est caché : sur Mac, tapez Cmd+Maj+point pour le voir ; sous Windows, Affichage > Éléments masqués.
6. Dans GitHub Desktop : écrivez « Site » dans *Summary*, **Commit to main**, puis **Publish repository** (décochez *Keep this code private*).
7. Sur github.com, ouvrez le dépôt : **Settings > Pages**. Source : *Deploy from a branch* ; branche `main`, dossier `/ (root)`, **Save**.
8. Après quelques minutes : `https://VOTRE-NOM.github.io/permis-b/`.

Sur téléphone : ouvrez l'adresse, puis « Ajouter à l'écran d'accueil ». Après un premier chargement complet, le site fonctionne sans connexion.

## Ce que contient le site, et ses limites

- 473 questions : 254 questions de situation écrites une à une et 219 questions de reconnaissance de panneaux générées à partir du catalogue.
- 219 signaux et panneaux additionnels. **Le catalogue n'est pas exhaustif** : variantes (distances, zones, vitesses), marquages, feux et matériel de chantier n'y figurent pas.
- 30 schémas simplifiés (pas des photos).
- Contenu rédigé avec une IA à partir du Code de la route (AR du 1/12/1975), **non relu par un expert** (auto-école, juriste). Une partie des règles seulement a été vérifiée en ligne. Les références d'article servent à vérifier. Faites relire avant une large diffusion.
- Ce ne sont pas des questions officielles.
- L'examen blanc applique : 50 questions, 15 s, 41/50, faute grave −5. La répartition des questions est un choix du site.
- **Le 1er juin 2027, le nouveau Code de la voie publique remplace l'ancien** : le contenu devra être mis à jour.
- Compatibilité NVDA / VoiceOver : conçue pour, mais **pas testée avec ces lecteurs d'écran**. La voix dépend des voix installées sur l'appareil (certaines demandent une connexion).

## Veille des sources

`.github/workflows/veille.yml` compare chaque lundi des pages officielles et ouvre une *issue* si elles changent. Il ne modifie jamais les questions. Certaines pages peuvent bloquer les robots, et une modification de la mise en page peut déclencher une fausse alerte. Activez *Issues* et les *Actions* dans le dépôt.

## Modifier le contenu (facultatif)

Textes dans `tools/content/`, puis `python3 tools/build.py`. Tests : `python3 tests/test_site.py` (nécessite Playwright).

## Sources et licences

- Panneaux : SVG distribués par le paquet `@osm-traffic-signs/converter` 0.9.0, où chaque signal belge est indiqué **domaine public** (origine : Wikimedia Commons / wiki OpenStreetMap). Les licences n'ont pas été revérifiées une par une sur Commons.
- Polices Atkinson Hyperlegible et OpenDyslexic : SIL Open Font License (textes dans `assets/fonts/`).
- Règles : <https://www.wegcode.be>, <https://www.codedelaroute.be>, <https://mobilit.belgium.be>, <https://www.vlaanderen.be>.
