# Mnémosyne : le musée des réussites de l'Humanité, 2006 → 2046

Projet pour la **Nuit de l'Info 2026**, sujet « la 20ᵉ édition » : créer le musée des réussites de l'Humanité, après un voyage involontaire en 2046.

## L'expérience

- **Introduction** : un prompt mal saisi, une dérive temporelle, un compteur 2026 → 2046 → 2026 dans un tunnel d'étoiles, puis un billet d'entrée nominatif.
- **La Rotonde** (3D) : six portails autour d'une chronosphère. Faites glisser pour tourner ; franchir un portail déclenche un vol de caméra jusqu'à la salle.
- **Six salles thématiques**, 56 œuvres : Terre, Corps, Esprit, Cosmos, Liens, Matière. Chaque salle a sa pièce maîtresse en 3D manipulable et un couloir de vitrines.
- **Réel ou imaginé, toujours distingué** : vitrines en laiton pour les *archives réelles* (2006-2026, faits vérifiés et sourcés) ; vitrines holographiques pour les *souvenirs du futur* (2027-2046, projections imaginées). Le badge le dit aussi en texte.
- **Objets et expériences** : couper l'ADN avec Cas9, déplier le miroir de James-Webb, écouter le chirp des ondes gravitationnelles, replier une protéine, rejouer le coup 37, dévier Dimorphos, parler aux cachalots, suivre la courbe de Keeling jusqu'à son pic imaginé…
- **La grande frise** : 40 ans sur 6 couloirs, avec un curseur pour voyager dans le temps.
- **Le chemin parcouru** : six courbes de données réelles (génome, solaire, Internet, espérance de vie, pauvreté, batteries), prolongées en pointillés vers 2046.
- **Visites guidées** avec Mnémo, l'audioguide (synthèse vocale facultative) : l'essentiel, les hasards heureux, fabriqué près de chez vous, et un parcours pour les enfants.
- **Le livre des visiteurs** : chacun ajoute son propre souvenir du futur.
- **La mémoire s'efface** : une jauge baisse avec le temps et rend floues les vitrines du futur (pas les archives réelles). Ouvrir des vitrines la ravive.
- **Surprises** : 7 fragments de mémoire cachés débloquent une lettre venue de 2046 ; une salle secrète (code Konami, ou `mnemosyne.reserve()` dans la console) ; tapez `2046`…

## Accessibilité

Navigation complète au clavier, dialogues natifs, libellés pour lecteurs d'écran, police Atkinson Hyperlegible, réglages : animations réduites (et respect de `prefers-reduced-motion`), contraste renforcé, lecture espacée, taille du texte, mode sans 3D, mémoire figée, audioguide vocal.

## Lancer

Site statique, sans build : ouvrez `index.html`, ou servez le dossier (`python3 -m http.server`). Three.js r128 est embarqué dans `js/vendor/` (licence MIT), donc tout fonctionne hors ligne, à part les polices Google.

Déploiement : GitHub Pages (Settings → Pages → *Deploy from a branch*), Netlify ou n'importe quel hébergeur statique.

## Structure

```
index.html        vues, dialogues, HUD
css/museum.css    univers visuel
js/data.js        contenu : salles, 56 œuvres, visites, séries de données, réserve
js/scenes.js      3D : tunnel temporel, rotonde, 9 objets procéduraux
js/fx.js          son (WebAudio), voix, expériences interactives
js/charts.js      courbes du « chemin parcouru »
js/app.js         routage, intro, salles, vitrines, frise, visites, mémoire, fragments
```

Les valeurs des archives réelles sont arrondies et sourcées dans chaque vitrine. Tout ce qui est daté après 2026 est une fiction assumée.
