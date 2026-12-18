> English: [screen.md](screen.md)

# Profil : `screen` (ébauche 0)

## Caractéristiques principales
largeur × hauteur, toile (référence, couleur, ouverture), couleur du coffre, manœuvre.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Coffre | `box` | `size`, `color`, `mounting` (`face`, `recess`, `integrated`) |
| Coulisses | `guide` | `type` (`zip`, `cable`, `rail`), `color` |
| Toile | `fabric` | `reference`, `color`, `openness` (%), `collection` |
| Barre de charge | `bottom-bar` | `color` |
| Manœuvre | `operation` | `crank`, `motor.wired`, `motor.radio`, `sensors` |

## Contextes
Vendu seul (dimensions saisies) ou dans un emplacement d'accueil (dimensions héritées d'une `pergola`, d'une `window`, d'une façade).

## Descripteur visuel (provisoire)

Le jeu de membres ci-dessous est une proposition **provisoire**, dans le style des profils recommandés (`window`, `roller-shutter`, `pergola`, `entrance-door`) : il peut changer avant qu'un moteur de rendu s'y appuie. 
Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `screen` | Tout screen vertical. |
| `screen/zip` | Screen zip, toile tenue dans les coulisses. |
| `screen/cable` | Screen guidé par câbles. |

Un screen zip reprend le modèle du volet roulant (profil `roller-shutter`) : un coffre qui contient la toile enroulée, deux guides latéraux, le tablier et une barre de lestage, avec un coffre beaucoup plus petit. Gauche et droite se lisent depuis l'extérieur.

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions de la baie (dans un mur) ou de l'espace libre sous la poutre, en mm. Pour un composant de pergola, le moteur de rendu prend par défaut la largeur entre les poteaux et la hauteur sous la poutre. |
| `mounting` | `facade` (coffre sur la façade au-dessus de la baie, coulisses zip sur la façade) \| `reveal` (coffre sous linteau dans les tableaux, coulisses fixées dedans) \| `beam` (coffre sous une poutre de pergola, coulisses aux deux bouts ; défaut d'un composant de pergola, où `mount` `front` ou `back` choisit la poutre). |
| `box` | `{ "kind": "external" \| "integrated" \| "renovation", "shape": forme, "size": mm, "height": mm, "depth": mm, "radius": mm, "chamfer": mm, "color": couleur }`. Mêmes membres que le coffre du volet roulant (`shape` : `square`, `round`, `rounded`, `chamfered`, `half-round` ; défaut `square`) mais petit : typiquement 85 à 150 mm (85, 100, 115, 130, 150), déduit du diamètre de la toile enroulée quand `height` et `depth` sont absents. `profile` (définition complète d'une coupe) est réservé pour plus tard. |
| `guideColor`, `finalRailColor`, `fabricColor` | Valeurs de couleur des coulisses zip (environ 35 à 45 mm), de la barre de lestage (défaut : la couleur des coulisses) et de la toile. |
| `openness` | Facteur d'ouverture de la toile en pourcentage (0 à 100) : un aspect translucide. |
| `rollDirection` | `exterior` \| `interior` : où la toile sort du coffre, comme pour le volet roulant. Défaut `exterior`. |
| `operation`, `operationSide` | `crank` \| `motor` \| `solar` et `left` \| `right`, comme pour le volet roulant. Défaut `motor`, `right`. |
| `open` | État à dessiner, de 0 (baissé) à 1 (remonté). |
| `mount` | Sur un composant seulement : `top` \| `front` \| `left` \| `right` \| `back` (un screen zip sur le côté d'une pergola a `left`, `right` ou `front`). |

## Mesures

`weight` (`KGM`) : toile au mètre carré, coffre et coulisses au mètre. Voir la spec §4.4.

## Contribution écologique

`FR-REP-PMCB` sur le poids ; `FR-DEEE` sur le moteur. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.
