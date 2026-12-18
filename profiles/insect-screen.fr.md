> English: [insect-screen.md](insect-screen.md)

# Profil : `insect-screen` (ébauche 0)

Moustiquaires pour fenêtres et portes.

## Caractéristiques principales (montrées en premier)
type, largeur × hauteur, maille, couleur du cadre.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Type | `screen.type` | `roller.vertical`, `roller.lateral`, `pleated`, `fixed`, `hinged`, `sliding` |
| Dimensions | `dimension.width`, `dimension.height` | millimètres |
| Maille | `mesh` | `type` (`standard`, `fine`, `pollen`, `pet`), `color` |
| Cadre | `frame` | `color`, `box.size` |
| Coulisses | `guide` | `type`, `brush` |
| Pose | `mounting` | `reveal`, `face`, `in-window-frame` |

## Contextes
Vendue seule, ou placée dans un composant d'une `window`, d'une `entrance-door` ou d'un `roller-shutter`.

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Enroulable latérale | Moustiquaire qui se tire sur le côté, pour une porte |
| Plissée | Moustiquaire qui se replie en accordéon |
| Pose en tableau | Posée dans l'épaisseur du mur, entre les deux côtés de l'ouverture |

## Besoins du générateur visuel
Type, couleur du cadre, couleur de la maille, sens d'ouverture.

## Descripteur visuel (provisoire)

Le jeu de membres ci-dessous est une proposition **provisoire**, dans le style des profils recommandés (`window`, `roller-shutter`, `pergola`, `entrance-door`) : il peut changer avant qu'un moteur de rendu s'y appuie. 
Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `insect-screen` | Toute moustiquaire. |
| `insect-screen/roller` | Moustiquaire enroulable. |
| `insect-screen/pleated` | Moustiquaire plissée. |
| `insect-screen/fixed` | Cadre fixe ou battant. |

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions hors tout, en mm. |
| `frameColor`, `meshColor` | Valeurs de couleur. |
| `meshKind` | `standard` \| `fine` \| `pollen` \| `pet`. |
| `hinge`, `open` | Pour les types battant et coulissant `left` \| `right` ; état à dessiner, de 0 (fermée) à 1 (ouverte). |

## Mesures

`weight` (`KGM`) est rarement donné sur le papier ; à ajouter seulement s'il l'est. Voir la spec §4.4.

## Contribution écologique

En général aucune ; `FR-REP-PMCB` quand le fournisseur la déclare. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.
