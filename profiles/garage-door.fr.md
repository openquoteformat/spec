> English: [garage-door.md](garage-door.md)

# Profil : `garage-door` (ébauche 0)

Portes de garage pour l'habitat (terminologie : EN 12433).

## Caractéristiques principales (montrées en premier)
type, largeur × hauteur de l'ouverture, dessin des panneaux, couleur, manœuvre.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Type | `door.type` | `sectional.overhead`, `sectional.side`, `roller`, `up-and-over`, `side-hinged` |
| Dimensions | `dimension.width`, `dimension.height` | ouverture finie |
| Panneaux | `panel` | `design` (`ribbed`, `cassette`, `smooth`, `micro-ribbed`), `finish` (`woodgrain`, `smooth`, `sandgrain`), `thickness` |
| Couleur | `color.outside`, `color.inside` | références de couleur |
| Vitrage | `window` | `count`, `shape` (`rectangular`, `round`, `square`), `row`, `glazing.type` |
| Portillon | `wicket` | `present`, `position`, `threshold` |
| Manœuvre | `operation` | `manual`, `motor.wired`, `motor.radio` ; `remote.count` |
| Sécurité | `safety` | `photocell`, `emergency-release` |

## Propriétés de l'étape `order`
`fitting.headroom`, `fitting.sideroom.left`, `fitting.sideroom.right`, `fitting.depth`, `track.type` (standard, faible retombée, relevage haut), `opening.side` (sectionnelle latérale, battante).

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Sectionnelle plafond | Porte en panneaux qui remonte et se range sous le plafond |
| Retombée de linteau | Hauteur libre entre le haut de l'ouverture et le plafond |
| Écoinçon | Largeur de mur disponible de chaque côté de l'ouverture |
| Portillon | Petite porte pour les piétons, découpée dans la porte de garage |

## Besoins du générateur visuel
Type, dessin et nombre des panneaux, couleurs, hublots (nombre, forme, rangée), position du portillon.

## Descripteur visuel (provisoire)

Le jeu de membres ci-dessous est une proposition **provisoire**, dans le style des profils recommandés (`window`, `roller-shutter`, `pergola`, `entrance-door`) : il peut changer avant qu'un moteur de rendu s'y appuie. 
Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `garage-door` | Toute porte de garage. |
| `garage-door/sectional` | Porte sectionnelle. |
| `garage-door/roller` | Porte enroulable. |
| `garage-door/up-and-over` | Porte basculante. |
| `garage-door/side-hinged` | Porte battante. |

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions de la baie, en mm. |
| `panelDesign`, `panelFinish` | `ribbed` \| `cassette` \| `smooth` \| `micro-ribbed` ; `woodgrain` \| `smooth` \| `sandgrain`. |
| `interiorColor`, `exteriorColor` | Valeurs de couleur. |
| `windows` | `{ "count": n, "row": n, "shape": "rectangular" \| "round" \| "arched" }`, ou absent. |
| `wicket`, `open` | Portillon dans le tablier (booléen) ; état à dessiner, de 0 (fermée) à 1 (ouverte). |

## Mesures

`weight` (`KGM`) à partir de la surface des panneaux et de leur épaisseur. Voir la spec §4.4.

## Contribution écologique

`FR-REP-PMCB` sur le poids ; `FR-DEEE` sur la motorisation et ses commandes. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.
