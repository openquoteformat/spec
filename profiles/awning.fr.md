> English: [awning.md](awning.md)

# Profil : `awning` (ébauche 0)

Store banne à bras pliants pour terrasses et balcons (terminologie : EN 12216).

## Caractéristiques principales (montrées en premier)
largeur × avancée, type de coffre, toile, couleur de l'armature, manœuvre.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Dimensions | `dimension.width`, `dimension.projection` | millimètres |
| Coffre | `housing` | `type` (`open`, `semi-cassette`, `cassette`), `color` |
| Bras | `arm` | `count`, `type` (`standard`, `reinforced`, `crossed`), `color` |
| Toile | `fabric` | `collection`, `reference`, `color`, `pattern` (`plain`, `striped`) |
| Lambrequin | `valance` | `type` (`none`, `fixed`, `roll-down`), `shape` (`straight`, `wavy`), `height` |
| Fixation | `mounting` | `wall`, `ceiling`, `rafter` ; `bracket.count` (étape `order`) |
| Manœuvre | `operation` | `crank`, `motor.wired`, `motor.radio` ; `sensor.wind`, `sensor.sun` |
| Éclairage | `lighting` | `none`, `led.arms`, `led.housing` |
| Chauffage | `accessory.heating` | facultatif |

## Composants
| Composant | Code de sens | Accepte |
|---|---|---|
| Store frontal à enroulement | `front.screen` | `screen` |

## Propriétés de l'étape `order`
`operation.side`, `mounting.bracket.count`, `mounting.support` (béton, brique, bois), `slope`.

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Coffre intégral | Boîtier qui enferme complètement la toile et les bras quand le store est replié |
| Avancée | Distance dont le store se déploie depuis le mur |
| Lambrequin | Bande de toile qui pend à l'avant du store |

## Besoins du générateur visuel
Largeur, avancée, type et couleur du coffre, nombre de bras, couleur et motif de la toile, lambrequin, pente, état déployé ou replié.

## Descripteur visuel (provisoire)

Le jeu de membres ci-dessous est une proposition **provisoire**, dans le style des profils recommandés (`window`, `roller-shutter`, `pergola`, `entrance-door`) : il peut changer avant qu'un moteur de rendu s'y appuie. 
Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `awning` | Tout store banne. |
| `awning/folding-arm` | Store banne à bras. |
| `awning/cassette` | Store banne à bras en coffre intégral. |

| Membre | Sens |
|---|---|
| `width`, `projection`, `height` | Largeur hors tout, avancée et hauteur de pose, en mm. |
| `housing` | `{ "kind": "open" \| "semi-cassette" \| "cassette", "color": couleur }`. |
| `frameColor`, `fabricColor` | Valeurs de couleur des bras et du coffre, et de la toile. |
| `fabricPattern` | `plain` \| `striped`. |
| `valance` | `{ "kind": "none" \| "fixed" \| "roll-down", "shape": "straight" \| "wavy", "height": mm }`. |
| `slope`, `open` | Pente en degrés ; état à dessiner, de 0 (rentré) à 1 (déployé). |

## Mesures

`weight` (`KGM`) à partir de la structure au mètre et de la toile au mètre carré. Voir la spec §4.4.

## Contribution écologique

`FR-REP-PMCB` sur le poids de la structure ; `FR-DEEE` sur le moteur et les capteurs. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.
