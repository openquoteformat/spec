> English: [entrance-door.md](entrance-door.md)

# Profil : `entrance-door` (ébauche 0)

Portes d'entrée avec leurs parties latérales et supérieure (terminologie : EN 12519).

## Caractéristiques principales (montrées en premier)
largeur × hauteur, matériau, modèle de panneau, couleur extérieure et intérieure, vitrage, serrure.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Dimensions | `dimension.width`, `dimension.height` | cadre hors tout |
| Matériau | `material` | `aluminium`, `pvc`, `timber`, `steel`, `mixed` |
| Vantail | `leaf` | `model`, `count` (`1`, `2`), `thickness` |
| Couleur | `color.outside`, `color.inside` | références de couleur |
| Vitrage | `glazing` | `type`, `pattern`, `privacy` (`clear`, `frosted`, `reflective`) |
| Serrure | `lock` | `points`, `type` (`manual`, `automatic`, `motorised`), `cylinder` |
| Poignée | `handle` | `outside` (`pull-bar`, `lever`, `knob`), `inside`, `finish` |
| Seuil | `threshold` | `type` (`standard`, `low`), `height` |

## Composants
| Composant | Code de sens | Accepte |
|---|---|---|
| Panneau latéral, à gauche ou à droite | `side.left`, `side.right` | `door-sidelight` |
| Panneau supérieur | `side.top` | `door-toplight` |

## Propriétés de l'étape `order`
`opening.hand` (gauche, droite), `opening.direction` (vers l'intérieur, vers l'extérieur), `fitting.type` (construction neuve, rénovation), `frame.depth`.

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Tierce | Petite partie fixe ou ouvrante à côté de la porte |
| Imposte | Partie vitrée au-dessus de la porte |
| Serrure 5 points | Serrure qui verrouille la porte à cinq endroits en même temps |
| Poussant droit | Porte qu'on pousse pour entrer, avec les charnières à droite |

## Besoins du générateur visuel
Modèle et nombre de vantaux, couleurs, motif du vitrage, type de poignée, panneaux latéraux et supérieur, sens d'ouverture.

## Descripteur visuel

Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `door` | Toute porte. |
| `door/entrance` | Porte d'entrée à un vantail (les latéraux et l'imposte sont des composants). |

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions hors tout du dormant, en mm. |
| `interiorColor`, `exteriorColor` | Valeurs de couleur (voir les conventions). |
| `hinge` | Côté des paumelles vu de l'extérieur : `left` \| `right`. |
| `opening` | `inward` \| `outward`. |
| `panel` | Nom du modèle de panneau (chaîne libre, propre au fournisseur). Styles génériques connus de tout moteur de rendu : `plain`, `grooves`, `glazed-strip`, `glazed-half`. |
| `glazing` | Comme pour la fenêtre : `{ "tint"?: couleur, "gloss": 0..1, "frosted"?: booléen }`. |

Exemple, dans un tarif (les chaînes sont des expressions) :

```json
{
  "type": "door/entrance",
  "width": "width",
  "height": "height",
  "interiorColor": {
    "ral": "interior_ral"
  },
  "exteriorColor": {
    "ral": "exterior_ral",
    "finish": "'satin'"
  },
  "hinge": "hinge",
  "opening": "'inward'",
  "panel": "model",
  "glazing": {
    "gloss": "0.5",
    "frosted": "true"
  }
}
```

`panel` lit ici le code de modèle du fournisseur dans une propriété ; un moteur de rendu qui ne le connaît pas retombe sur le style générique le plus proche, ou sur `plain`.

## Mesures

`weight` (`KGM`) : vantail par modèle et épaisseur, dormant au mètre, vitrage au mètre carré. Voir la spec §4.4.

## Contribution écologique

Un éco-organisme du bâtiment (`FR-REP-PMCB` en France) sur le poids ; `FR-DEEE` sur une serrure motorisée ou électronique. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.

## Performances et certifications

`performances` recommandées (spec §4.5). Les identifiants sont RECOMMANDÉS, pas obligatoires ; un tarif n'annonce que les valeurs que sa source annonce, et écrit l'unité et la norme de la source. Une valeur qui dépend du vitrage ou de la taille est une table ou un `match`, et vaut `null` quand la source ne la donne pas pour la configuration.

| Identifiant | Sens | Unité | Norme usuelle | Valeur |
|---|---|---|---|---|
| `uw` | coefficient de transmission thermique de la fenêtre entière (ou, pour une porte, `ud` du bloc-porte, même unité et même norme) | `unitText` `W/(m²·K)` | EN ISO 10077-1 | nombre |
| `ug` | coefficient de transmission thermique du vitrage | `unitText` `W/(m²·K)` | EN 673 | nombre |
| `sw` | facteur solaire | aucune (rapport de 0 à 1) | EN 410 | nombre |
| `tlw` | transmission lumineuse | aucune (rapport de 0 à 1) | EN 410 | nombre |
| `acoustic` | affaiblissement acoustique Rw+Ctr | `2N` (décibel) | EN ISO 10140 | nombre |
| `aev` | perméabilité à l'air, étanchéité à l'eau, résistance au vent | aucune | EN 12207, EN 12208, EN 12210 | texte tel que `A*4 E*7B V*A2` |
| `burglar` | classe de résistance à l'effraction | aucune | EN 1627 | texte tel que `RC2` |

Aucun code de la Recommandation 20 n'est donné ici pour `W/(m²·K)` : l'écrire dans `unitText` sauf si l'on a vérifié qu'un code existe. `certifications` recommandées (spec §4.6), par `scheme` : `CE` (avec la norme harmonisée de la famille de produits en `reference`, `EN 14351-1`), `NF` et `ACOTHERM` (avec leur `level`, par exemple `Th11 AC1`), `CEKAL` pour le vitrage, `QUALICOAT` pour un dormant en aluminium laqué, et `ISO-9001` sur le `supplier`. Pour une porte, `ud` (coefficient thermique du bloc-porte) PEUT être employé à côté de `uw` ou à sa place ; `burglar` et `acoustic` sont alors souvent les valeurs en tête. N'écrire une marque que si la source l'annonce.

## Descriptions

Même usage que pour la fenêtre : `default` est la ligne de catalogue du modèle de porte, `simple` une formulation claire pour le client final (sécurité, isolation), `detailed` le texte technique (certifications, valeurs thermiques), `factory` les notes d'atelier (usinages de serrure, références de paumelles). Voir la spec §2.6.
