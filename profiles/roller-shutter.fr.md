> English: [roller-shutter.md](roller-shutter.md)

# Profil : `roller-shutter` (ébauche 0)

## Caractéristiques principales
largeur × hauteur, type de pose, matériau et couleur des lames, manœuvre.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Pose | `installation` | `renovation`, `built-in`, `tunnel`, `exterior-box` |
| Coffre | `box` | `shape`, `size`, `color` |
| Tablier | `curtain` | `slat.material` (`pvc`, `aluminium`), `slat.profile`, `color` |
| Coulisses | `guide` | `color`, `width` |
| Lame finale | `final-slat` | `color` |
| Manœuvre | `operation` | `strap`, `crank`, `motor.wired`, `motor.radio`, `motor.solar` |
| Étape `order` | — | `operation.side`, `cable.exit`, `motor.brand` |

## Intégré dans une fenêtre

Un volet roulant fabriqué et livré intégré à une fenêtre (`roller-shutter/integrated`, pose `integrated`) est un **composant de la fenêtre ou d'un bloc-baie** avec `"assembly": "integrated"` (spec §6), et non un second article : voir [Bloc-baie dans le profil fenêtre](window.fr.md#bloc-baie--une-fenêtre-avec-un-volet-intégré) et les règles de présentation de la spec §12.4. Un volet vendu seul n'a pas d'`assembly`.

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Coulisse | Rail vertical dans lequel descend le volet |
| Lame finale | Barre du bas du volet |
| Coffre | Boîtier en haut qui contient le volet enroulé |

## Descripteur visuel

Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `roller-shutter` | Tout volet roulant. |
| `roller-shutter/external` | Coffre extérieur au-dessus de l'ouverture (pose par défaut `facade`). |
| `roller-shutter/integrated` | Coffre posé sur le dormant, dans l'ouverture (pose par défaut `integrated`). |
| `roller-shutter/renovation` | Coffre de rénovation, sous linteau dans le tableau (pose par défaut `reveal`). |

Un volet roulant est toujours posé dans une baie : un moteur de rendu le dessine en contexte (le mur avec ses tableaux, l'appui, une fenêtre en retrait dans l'ouverture), jamais isolé. Gauche et droite se lisent depuis l'extérieur.

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions de la **baie** que le volet couvre, en mm (pas celles du coffre). |
| `mounting` | `facade` (pose en façade : coffre sur la façade au-dessus de la baie, coulisses sur la façade de chaque côté, lames devant la baie) \| `reveal` (sous linteau / en tableau : coffre sous le linteau dans les tableaux, au nu de la façade, coulisses fixées dans les tableaux du coffre à l'appui, lames entre elles ; la pose de rénovation la plus courante) \| `integrated` (coffre intégré / monobloc : coffre sur le haut du dormant dans l'ouverture, coulisses sur le dormant) \| `interior` (coffre intérieur, traditionnel : pas de coffre dehors, seulement lames et coulisses dans les tableaux extérieurs ; le coffre est côté pièce au-dessus de la fenêtre). Défaut selon `box.kind` : `renovation` donne `reveal`, `integrated` donne `integrated`, `external` et `plaster` donnent `facade`. |
| `box` | `{ "kind": "external" \| "integrated" \| "renovation" \| "plaster", "shape": forme, "size": mm, "height": mm, "depth": mm, "radius": mm, "chamfer": mm, "color": couleur }`. `shape` est la coupe du coffre vue de côté (le tablier sort en bas) : `round` (rond : grand quart de rond avant-haut, le défaut), `chamfered` (pan coupé : angle avant-haut coupé à 45°, côtés `chamfer`, par défaut le tiers de la hauteur), `square` (droit), `rounded` (1/4 de rond : quart de rond sur l'arête avant-bas, rayon `radius`, par défaut la moitié de la hauteur, plus petit que `round`), `half-round` (demi-rond, face semi-circulaire). Le `kind` `plaster` est un coffre à crépir : coffre de façade dont la face et le dessus portent un support d'enduit, donc on ne voit que l'enduit et la sortie du tablier ; `shape` `square` (défaut) ou `chamfered` seulement. `height` et `depth` (mm) sont les dimensions hors tout du coffre ; `size` donne les deux ; absentes, le moteur de rendu déduit la hauteur de l'**enroulement** (axe plus tablier enroulé, d'après la hauteur et l'épaisseur de lame) arrondie à une taille courante (137, 150, 165, 180, 205, 250), et la profondeur égale la hauteur. `radius` et `chamfer` règlent l'arrondi de `round` / `rounded` et le pan de `chamfered`. Le coffre a la largeur de la baie en tableau, la largeur de la baie plus deux coulisses en façade ; des joues ferment les deux bouts, à la coupe du coffre. |
| `rollDirection` | `exterior` \| `interior`. Où le tablier sort du coffre : à l'avant (enroulement extérieur) ou à l'arrière (enroulement intérieur, plus près de la fenêtre, qui libère le rebord de l'appui). Défaut `exterior`. |
| `slat` | `{ "material": "alu" \| "pvc", "height": mm }`. `alu` : lame d'aluminium double paroi d'environ 37 à 45 mm de hauteur visible et 8 à 9 mm d'épaisseur, profil galbé ; `pvc` : 40 à 55 mm, plus épaisse. Défaut `alu`, 40 mm. |
| `slatColor`, `guideColor`, `finalRailColor` | Valeurs de couleur des lames, des coulisses (profils en U d'environ 45 à 55 mm de large sur 20 à 25 mm de profondeur, les lames s'y engageant de 15 à 20 mm) et de la lame finale (barre plate d'environ 45 x 15 mm avec un joint caoutchouc, souvent de la couleur des coulisses, qui est son défaut). La couleur du coffre est `box.color`. |
| `open` | État à dessiner, de 0 (fermé, tablier posé sur l'appui) à 1 (ouvert, tablier dans le coffre). Le bas du tablier monte ; rien n'est dessiné en dessous. |
| `operation` | `strap` (sangle : enrouleur et sangle sur le mur intérieur à côté de la fenêtre) \| `crank` (treuil / manivelle : sortie et tringle sur le mur intérieur) \| `motor` (rien n'est dessiné) \| `solar` (petit panneau sur la face du coffre). Défaut `motor`. |
| `operationSide` | `left` \| `right` : le côté de la sangle, de la sortie de manivelle ou du panneau solaire. Défaut `right`. |
| `mount` | Seulement sur le `visual` d'un composant : place du volet sur son parent, `top` \| `front` \| `left` \| `right` \| `back`. Un volet roulant composant d'une fenêtre a `top` et reprend la baie de la fenêtre. |

Exemple, dans un tarif (les chaînes sont des expressions) :

```json
{
  "type": "roller-shutter/renovation",
  "width": "width",
  "height": "height",
  "mounting": "'reveal'",
  "box": {
    "kind": "'renovation'",
    "shape": "'round'",
    "size": "150",
    "color": {
      "ral": "box_ral"
    }
  },
  "rollDirection": "'exterior'",
  "operation": "operation",
  "operationSide": "'right'",
  "slatColor": {
    "ral": "slat_ral"
  },
  "guideColor": {
    "ral": "guide_ral"
  },
  "open": "0",
  "mount": "'top'"
}
```

`mount` n'est écrit que lorsque le produit est utilisé comme composant.

## Mesures

`weight` (`KGM`) : tablier au mètre carré (kg/m², par profil de lame) multiplié par la surface, plus le coffre et les coulisses au mètre (kg/m). Voir la spec §4.4.

## Contribution écologique

Un éco-organisme du bâtiment (`FR-REP-PMCB` en France) sur le poids ; `FR-DEEE` sur le moteur et la commande radio, en général un montant forfaitaire par moteur. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.

## Performances et certifications

`performances` recommandées (spec §4.5), seulement quand la source les annonce : `wind_class` (classe de résistance au vent, un texte tel que `3`, norme EN 13659) et `thermal_delta_r` (résistance thermique additionnelle du volet avec sa lame d'air, `unitText` `m²·K/W`, norme EN 13125). L'une comme l'autre peut dépendre de la largeur, du profil de lame ou du coloris. `certifications` recommandées (spec §4.6) : `CE` (avec `reference` `EN 13659`), `QUALICOAT` pour des lames d'aluminium laquées, `ISO-9001` sur le `supplier`.
