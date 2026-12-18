> English: [gate.md](gate.md)

# Profil : `gate` (ébauche 0)

Portails d'entrée de propriété, portillons et panneaux de clôture assortis (terminologie : EN 12433).

## Caractéristiques principales (montrées en premier)
type, largeur entre piliers × hauteur, matériau, modèle de remplissage, couleur, automatisme.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Type | `gate.type` | `swing.single`, `swing.double`, `sliding`, `sliding.telescopic` |
| Dimensions | `dimension.width`, `dimension.height` | largeur libre entre piliers, hauteur côté gonds |
| Vantaux | `leaf` | `count`, `split` (`equal`, `unequal`), `width.left`, `width.right` |
| Forme du haut | `shape.top` | `straight`, `arched`, `inverted-arch`, `sloping` |
| Matériau | `material` | `aluminium`, `steel`, `pvc`, `timber` |
| Remplissage | `infill` | `model`, `type` (`solid`, `slatted`, `open`, `mixed`), `slat.direction` |
| Couleur | `color.frame`, `color.infill` | références de couleur |
| Automatisme | `operation` | `manual`, `motor.arm`, `motor.underground`, `motor.integrated`, `motor.sliding` |
| Quincaillerie | `hardware` | `lock`, `handle`, `stop`, `hinge.type` |
| Poteaux | `post` | `supplied` (booléen), `section`, `color` |

## Composants
| Composant | Code de sens | Accepte |
|---|---|---|
| Portillon assorti | `side.pedestrian` | `gate` |
| Panneaux de clôture assortis | `side.fence` | `fence-panel` |

## Propriétés de l'étape `order`
`opening.direction` (vers l'intérieur, vers l'extérieur ; pour un coulissant : gauche, droite), `slope.ground`, `pillar.type`, `leaf.active` (quel vantail s'ouvre en premier).

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Battant | Portail qui s'ouvre comme une porte, en pivotant |
| Coulissant | Portail qui glisse sur le côté, le long de la clôture |
| Chapeau de gendarme | Dessus du portail en courbe, plus haut au milieu |
| Ajouré | Remplissage qui laisse voir à travers |

## Besoins du générateur visuel
Type, nombre et répartition des vantaux, forme du haut, type de remplissage et sens des lames, couleurs, poteaux, sens d'ouverture.

## Descripteur visuel (provisoire)

Le jeu de membres ci-dessous est une proposition **provisoire**, dans le style des profils recommandés (`window`, `roller-shutter`, `pergola`, `entrance-door`) : il peut changer avant qu'un moteur de rendu s'y appuie. 
Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `gate` | Tout portail. |
| `gate/swing` | Portail battant à un ou deux vantaux. |
| `gate/sliding` | Portail coulissant. |

| Membre | Sens |
|---|---|
| `width`, `height` | Largeur libre entre piliers et hauteur, en mm. |
| `leaves`, `split` | Nombre de vantaux ; pour deux vantaux `equal` \| `unequal`. |
| `topShape` | `straight` \| `arched` \| `inverted-arch` \| `sloping`. |
| `infill`, `slatDirection` | `bars` \| `slats` \| `solid` \| `mesh` ; `vertical` \| `horizontal`. |
| `color`, `opening`, `open` | Valeur de couleur ; portails battants `inward` \| `outward` ; état à dessiner, de 0 (fermé) à 1 (ouvert). |

## Mesures

`weight` (`KGM`) à partir du cadre au mètre et du remplissage au mètre carré. Voir la spec §4.4.

## Contribution écologique

`FR-REP-PMCB` sur le poids ; `FR-DEEE` sur la motorisation. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.
