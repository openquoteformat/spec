> English: [pergola.md](pergola.md)

# Profil : `pergola` (ébauche 0)

## Caractéristiques principales (montrées en premier)
largeur × avancée, type de toit, couleur de la structure, éléments latéraux, motorisation, éclairage.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Structure | `structure` | `width`, `projection`, `height` (passage), `posts` (nombre), `post.position`, `mounting` (`freestanding` / `wall`), `color` |
| Toit | `roof` | `type` (`louvres.adjustable`, `louvres.retractable`, `fabric`, `glass`, `polycarbonate`), `color`, `orientation` |
| Côtés | `side.left`, `side.right`, `side.front`, `side.back` | emplacement : `screen`, `glass-wall`, `fixed-panel`, `none` |
| Gouttière / évacuation | `drainage` | `side`, `downpipe.post` (étape `order`) |
| Éclairage | `lighting` | `none`, `led.perimeter`, `led.louvres`, `spots` |
| Motorisation | `operation` | `manual`, `motor.wired`, `motor.radio`, `sensors` (pluie, vent, soleil) |
| Chauffage, son | `accessory.*` | facultatif |

## Stores dans une pergola (décision D13)
- **Intégré** : option du produit pergola, mêmes codes de sens que pour un `screen`.
- **Ajouté** : produit `screen` dans un emplacement latéral, dimensions héritées.
- **Seul** : produit `screen` avec des dimensions saisies.

La forme **Ajouté** est un composant, et elle déclare son `assembly` (spec §6) selon le fabricant : `"supplied"` quand les stores sont livrés avec la pergola dans le même article et posés sur place (le cas usuel), `"integrated"` quand le fabricant les intègre à la structure (le coffre dans la poutre, les coulisses dans les poteaux) et livre la pergola avec eux. Quand la source ne le dit pas, ne mettre aucun `assembly` et poser la question. Une pergola avec un store latéral de chaque côté est un composant avec `positions` :

```json
{ "id": "side_screen", "semantic": "screen", "accepts": ["screen_zip"], "positions": ["left", "right"],
  "assembly": "supplied",
  "bind": { "width": { "expr": "projection - 120", "locked": true } } }
```

Les stores font partie de l'article pergola, montrés dessous avec la formulation de l'`assembly` (« avec 2 stores latéraux, fournis ») ; leur quantité est **par pergola** (la `quantity` de l'exemplaire, 2 stores à un endroit), et le prix de l'article est le total unitaire de la pergola, qui les inclut (spec §12.4). Un store **Seul** est son propre article.

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Lames orientables | Toit dont les lames pivotent pour laisser passer ou couper le soleil |
| Screen zip | Toile verticale tenue sur les côtés, qui résiste au vent |
| Avancée | Profondeur de la pergola depuis le mur |

## Besoins du générateur visuel
Volume de la structure, nombre et position des poteaux, type de toit et sens des lames, couleur par élément, contenu des côtés avec couleur et ouverture de la toile, présence de l'éclairage.

## Descripteur visuel

Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `pergola` | Toute pergola. |
| `pergola/bioclimatic` | Pergola à lames orientables. |
| `pergola/fixed-roof` | Pergola à toit fixe. |
| `pergola/retractable` | Pergola à toile rétractable. |

| Membre | Sens |
|---|---|
| `width`, `depth`, `height` | Largeur hors tout, profondeur (avancée depuis le mur, ou second côté si elle est autoportée) et hauteur libre sous la poutre, en mm. |
| `posts` | Nombre de poteaux : `2` (adossée) ou `4`. |
| `structureColor` | Valeur de couleur de la structure (poteaux, poutres). |
| `bladeColor` | Valeur de couleur des lames. |
| `bladeAngle` | Angle des lames en degrés, de 0 (fermées) à 90 (grandes ouvertes). |
| `led` | Éclairage : `none` \| `perimeter` \| `blades`. |
| `ledColor` | Facultatif. Valeur de couleur de l'éclairage. |

Exemple, dans un tarif (les chaînes sont des expressions) :

```json
{
  "type": "pergola/bioclimatic",
  "width": "width",
  "depth": "projection",
  "height": "passage_height",
  "posts": "posts",
  "structureColor": {
    "ral": "structure_ral"
  },
  "bladeColor": {
    "ral": "blade_ral"
  },
  "bladeAngle": "blade_angle",
  "led": "lighting"
}
```

Les éléments de côté (screens zip, parois vitrées) sont des composants avec leur propre `visual` et un `mount` valant `left`, `right`, `front` ou `back`.

## Mesures

`weight` (`KGM`) : profilés aluminium au mètre et lames au mètre carré ; le poids de la structure sert souvent de base à une ligne eco. Voir la spec §4.4.

## Contribution écologique

Un éco-organisme du bâtiment (`FR-REP-PMCB` en France) sur le poids de la structure ; `FR-DEEE` sur le moteur, les capteurs et l'éclairage LED. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.

## Performances et certifications

`performances` recommandées (spec §4.5), seulement quand la source les annonce : `wind_resistance` (la vitesse de vent que la toiture supporte en position fermée, `unit` `KMH` ; la source indique l'essai ou la norme employée, la recopier dans `standard`) et `snow_load` (`unit` `KPA`). L'une comme l'autre peut dépendre de la portée, du nombre de poteaux ou de l'option de toiture. `certifications` recommandées (spec §4.6) : `CE` quand la source annonce une déclaration de performance, `QUALICOAT` pour une structure laquée, `ISO-9001` sur le `supplier`.
