> English: [venetian-blind.md](venetian-blind.md)

# Profil : `venetian-blind` (ébauche 0)

Stores vénitiens extérieurs à lames orientables (terminologie : EN 12216).

## Caractéristiques principales (montrées en premier)
largeur × hauteur, type de lame, couleur des lames, guidage, manœuvre.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Dimensions | `dimension.width`, `dimension.height` | millimètres |
| Lames | `slat` | `profile` (`flat`, `c-shaped`, `z-shaped`, `s-shaped`), `width`, `color`, `edge` (`beaded`, `plain`) |
| Guidage | `guide` | `type` (`rail`, `cable`), `color` |
| Caisson supérieur | `headrail` | `color`, `cover` (`none`, `fascia`, `box`) |
| Lame finale | `bottom-rail` | `color` |
| Manœuvre | `operation` | `crank`, `motor.wired`, `motor.radio` ; `tilt` (`standard`, `daylight`) |
| Paquet | `stack` | `height` (calculée) |

## Propriétés de l'étape `order`
`operation.side`, `cable.exit`, `mounting.bracket`, `coupling` (plusieurs stores sur un même moteur).

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Brise-soleil orientable | Store extérieur à lames qu'on incline pour doser la lumière |
| Lame en Z | Lame dont la forme ferme mieux et assombrit davantage |
| Hauteur de paquet | Place que prennent les lames quand le store est remonté |

## Besoins du générateur visuel
Profil et couleur des lames, angle d'inclinaison, hauteur abaissée, type de guidage, habillage du caisson supérieur.

## Descripteur visuel (provisoire)

Le jeu de membres ci-dessous est une proposition **provisoire**, dans le style des profils recommandés (`window`, `roller-shutter`, `pergola`, `entrance-door`) : il peut changer avant qu'un moteur de rendu s'y appuie. 
Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `venetian-blind` | Tout store vénitien. |
| `venetian-blind/external` | Store vénitien extérieur à lames orientables. |

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions hors tout, en mm. |
| `slatProfile`, `slatWidth` | Forme des lames (`flat` \| `c-shaped` \| `z-shaped` \| `s-shaped`) et largeur en mm. |
| `slatColor`, `guideColor` | Valeurs de couleur. |
| `headrail` | `{ "cover": "none" \| "fascia" \| "box", "color": couleur }`. |
| `tilt`, `open` | Inclinaison des lames en degrés (0 à 90) ; état à dessiner, de 0 (baissé) à 1 (remonté). |

### Store enrouleur intérieur (`blind/roller`)

Un store enrouleur posé dans une fenêtre reprend le modèle d'enroulement du volet roulant (profil `roller-shutter`) avec un très petit coffre. Ce n'est pas un store vénitien ; le type est décrit ici parce que c'est le store intérieur du catalogue.

| `type` | Usage |
|---|---|
| `blind/roller` | Store enrouleur intérieur (toile sur un rouleau). |

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions de la baie de la fenêtre, en mm (défaut : la fenêtre parente). |
| `mounting` | `reveal` (dans le tableau côté pièce, à la largeur de la baie) \| `sash` (posé sur l'ouvrant, dans le dormant). Défaut `reveal`. |
| `box` | `{ "kind": "cassette" \| "none", "shape": forme, "size": mm, "height": mm, "depth": mm, "radius": mm, "chamfer": mm, "color": couleur }`. `cassette` : un coffre de 40 à 70 mm ; `none` : un rouleau nu entre deux supports. Les autres membres sont ceux du coffre du volet roulant. |
| `fabricColor`, `openness`, `finalRailColor` | Couleur de la toile, facteur d'ouverture de la toile en pourcentage (0 à 100), couleur de la fine barre du bas (défaut : la couleur de la toile). |
| `guides` | `true` dessine de fines coulisses latérales (store tendu). Défaut `false`. |
| `open` | État à dessiner, de 0 (baissé) à 1 (remonté). |
| `mount` | Sur un composant seulement : `top` pour un store de fenêtre. |

## Mesures

`weight` (`KGM`) : lames au mètre carré plus caisson au mètre. Voir la spec §4.4.

## Contribution écologique

`FR-REP-PMCB` sur le poids ; `FR-DEEE` sur le moteur. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.
