> English: [swing-shutter.md](swing-shutter.md)

# Profil : `swing-shutter` (ébauche 0)

Volets battants et coulissants (terminologie : EN 12216).

## Caractéristiques principales (montrées en premier)
type, largeur × hauteur, nombre de vantaux, style de panneau, matériau, couleur.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Type | `shutter.type` | `hinged`, `sliding`, `folding` |
| Dimensions | `dimension.width`, `dimension.height` | millimètres |
| Vantaux | `leaf` | `count`, `split`, `fold` (vantaux par côté) |
| Panneau | `panel` | `style` (`boarded`, `louvred.fixed`, `louvred.adjustable`, `solid`, `mixed`), `bar` (`none`, `z`, `straight`) |
| Forme du haut | `shape.top` | `straight`, `arched`, `segmental` |
| Matériau | `material` | `aluminium`, `pvc`, `timber`, `composite` |
| Couleur | `color.leaf`, `color.hardware` | références de couleur |
| Quincaillerie | `hardware` | `hinge.type`, `stay` (`tie-back`), `closure` (`espagnolette`, `bar`) |
| Manœuvre | `operation` | `manual`, `motor.wired`, `motor.radio`, `motor.solar` |

## Propriétés de l'étape `order`
`fitting.type` (sur gonds dans le tableau, sur cadre), `hinge.existing` (réemploi), `rail.length` (coulissant).

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Volet battant | Volet qui s'ouvre vers l'extérieur comme une porte |
| Persienné | Volet à lames inclinées qui laisse passer l'air |
| Espagnolette | Tige de fermeture qui verrouille le volet en haut et en bas |
| Arrêt de volet | Pièce fixée au mur qui tient le volet ouvert |

## Besoins du générateur visuel
Type, nombre et pliage des vantaux, style de panneau, barre, forme du haut, couleurs, état ouvert ou fermé.

## Descripteur visuel (provisoire)

Le jeu de membres ci-dessous est une proposition **provisoire**, dans le style des profils recommandés (`window`, `roller-shutter`, `pergola`, `entrance-door`) : il peut changer avant qu'un moteur de rendu s'y appuie. 
Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `swing-shutter` | Tout volet battant, coulissant ou repliable. |
| `swing-shutter/hinged` | Volet battant. |
| `swing-shutter/sliding` | Volet coulissant. |
| `swing-shutter/folding` | Volet repliable. |

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions hors tout, en mm. |
| `leaves`, `fold` | Nombre de vantaux ; vantaux par côté quand ils se replient. |
| `panelStyle`, `bar` | `boarded` \| `louvred-fixed` \| `louvred-adjustable` \| `solid` \| `mixed` ; barre `none` \| `z` \| `straight`. |
| `topShape` | `straight` \| `arched` \| `sloping`. |
| `color`, `open` | Valeur de couleur ; état à dessiner, de 0 (fermé) à 1 (grand ouvert). |

## Mesures

`weight` (`KGM`) à partir de la surface des vantaux et de la matière. Voir la spec §4.4.

## Contribution écologique

`FR-REP-PMCB` sur le poids. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.
