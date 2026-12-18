> English: [window.md](window.md)

# Profil : `window` (ébauche 0)

## Caractéristiques principales
largeur × hauteur, matériau, nombre de vantaux et type d'ouverture, couleurs intérieure et extérieure, vitrage.

## Éléments
| Élément | Code | Attributs |
|---|---|---|
| Cadre | `frame` | `material` (`pvc`, `aluminium`, `wood`, `mixed`), `profile`, `installation` (`new`, `renovation`) |
| Vantaux | `sash` | `count`, par vantail `opening` (`fixed`, `casement`, `tilt-turn`, `sliding`), `hinge.side` |
| Meneau / traverse | `mullion`, `transom` | nombre, positions |
| Petits-bois | `glazing-bar` | `pattern`, `count` |
| Vitrage | `glazing` | `type` (double, triple), `ug`, `safety`, `obscured` |
| Couleurs | `color.inside`, `color.outside` | références de nuancier |
| Quincaillerie | `handle` | `model`, `color`, `lock` |
| Éléments intégrés | emplacements `shutter`, `screen` | accueil facultatif pour `roller-shutter` / `screen` ; le composant déclare son `assembly` (voir [Bloc-baie](#bloc-baie--une-fenêtre-avec-un-volet-intégré)) |

## Exemples en langage simple
| Technique | Simple |
|---|---|
| Meneau | Montant vertical fixe qui sépare deux parties de la fenêtre |
| Battant / ouvrant | Partie de la fenêtre qui s'ouvre |
| Dormant | Cadre fixe posé dans le mur |
| Petits-bois | Barrettes décoratives qui dessinent des carreaux sur la vitre |
| Bloc-baie | Un seul ensemble : une fenêtre raccourcie de la hauteur d'un coffre de volet roulant, avec le volet intégré à son cadre |

## Descripteur visuel

Le `visual` du produit (spec §12.1) porte un chemin `type`, puis les membres ci-dessous. Couleurs, dimensions et états suivent les [conventions des profils](README.fr.md#conventions-du-descripteur-visuel).

| `type` | Usage |
|---|---|
| `window` | Toute fenêtre. |
| `window/casement` | Fenêtre à battants (cas courant). |
| `window/fixed` | Châssis fixe. |
| `window/sliding` | Fenêtre coulissante. |

| Membre | Sens |
|---|---|
| `width`, `height` | Dimensions hors tout du dormant, en mm. |
| `leaves` | Liste des vantaux de gauche à droite, vus de l'extérieur : `{ "opening": "fixed" \| "casement" \| "tilt-turn" \| "tilt" \| "sliding", "hinge": "left" \| "right", "open"?: 0..1 }`. `open` est l'état à dessiner (0 fermé, 1 grand ouvert). |
| `interiorColor`, `exteriorColor` | Valeurs de couleur (voir les conventions). |
| `glazing` | `{ "tint"?: couleur, "gloss": 0..1, "frosted"?: booléen }`. `gloss` est la brillance du verre ; `frosted` vaut vrai pour un verre dépoli. |
| `handle` | `{ "height": mm depuis le bas du dormant, "color"?: couleur }`. |
| `muntins` | Facultatif. `{ "rows": n, "cols": n }` : petits-bois par vantail. |

Exemple, dans un tarif (les chaînes sont des expressions) :

```json
{
  "type": "window/casement",
  "width": "width",
  "height": "height",
  "leaves": [
    {
      "opening": "'casement'",
      "hinge": "'left'"
    },
    {
      "opening": "'tilt-turn'",
      "hinge": "'right'"
    }
  ],
  "interiorColor": {
    "ral": "interior_ral"
  },
  "exteriorColor": {
    "ral": "exterior_ral",
    "finish": "'textured'"
  },
  "glazing": {
    "gloss": "0.6",
    "frosted": "glass == 'frosted'"
  },
  "handle": {
    "height": "1000"
  }
}
```

Les chaînes sont des expressions (spec §12.1) : les littéraux sont entre apostrophes (`"'casement'"`), les propriétés s'écrivent en nom nu. Un volet roulant proposé avec la fenêtre est un composant dont le `visual` porte `mount: "top"`.

## Bloc-baie : une fenêtre avec un volet intégré

Un **bloc-baie** est **un seul article** : une fenêtre raccourcie de la hauteur du coffre du volet roulant, et le volet intégré à son cadre, fabriqués et livrés ensemble. L'écrire comme **un produit avec des composants**, et non comme deux produits chiffrés côte à côte : deux lignes feraient croire que le volet est une pièce distincte à fabriquer, commander et poser. Le volet est un composant avec `"assembly": "integrated"` (spec §6), et la hauteur de la fenêtre est réduite de la hauteur du coffre par un `bind` verrouillé :

```json
{
  "id": "bay_block",
  "label": "Bloc-baie",
  "properties": [
    { "id": "width", "type": "number", "min": 600, "max": 2400, "default": 1200 },
    { "id": "height", "type": "number", "min": 900, "max": 2600, "default": 1500 },
    { "id": "box_height", "type": "number", "min": 137, "max": 250, "default": 180 }
  ],
  "components": [
    { "id": "window", "semantic": "window", "accepts": ["pvc_1", "pvc_2"], "min": 1, "max": 1,
      "bind": { "width": { "expr": "width", "locked": true },
                "height": { "expr": "height - box_height", "locked": true } } },
    { "id": "shutter", "semantic": "shutter", "accepts": ["rs_box"], "min": 1, "max": 1,
      "assembly": "integrated",
      "bind": { "width": { "expr": "width", "locked": true },
                "height": { "expr": "height", "locked": true } } }
  ]
}
```

`height` est la hauteur totale de l'ensemble ; la fenêtre fait `height - box_height` de haut et le volet couvre tout l'ensemble. Le total unitaire du bloc-baie inclut les deux exemplaires (spec §9.3), et un programme montre la fenêtre et le volet sous le bloc-baie, le volet comme « dont un volet roulant, intégré » (spec §12.4). Quand le produit fenêtre d'un fournisseur contient déjà le volet comme composant (comme dans l'exemple de ce dépôt), le même `assembly` se met sur ce composant. Quand la source ne dit pas si le volet est intégré ou seulement livré avec la fenêtre, ne mettre aucun `assembly` et poser la question au fournisseur. Pour un volet livré avec la fenêtre et posé sur place, écrire `"assembly": "supplied"`. Un [volet roulant](roller-shutter.fr.md) vendu seul est un produit à part, sans `assembly`.

## Parcours de saisie

Un exemple de `steps` pour une fenêtre (spec §5.7) : `dimensions` (largeur, hauteur), `appearance` (matériau, couleurs, vitrage), `installation` (type de pose, quincaillerie). Le côté d'ouverture d'un ouvrant est demandé à la commande et non au devis : `required: true`, `stage: "order"`, `prompt: "recommended"` ; il ne change aucun prix. Les extras facultatifs (petits-bois, volet intégré) sont `prompt: "optional"`.

## Mesures

`weight` (`KGM`) : profilés du dormant au mètre (kg/m, table par série de profilé) plus vitrage au mètre carré (kg/m², par type de verre) multiplié par la surface, plus la quincaillerie. En option `glass_area` (`MTK`). Voir la spec §4.4.

## Contribution écologique

En général un éco-organisme des produits et matériaux de construction (`FR-REP-PMCB` en France), au kilogramme à partir de la mesure `weight` ; `FR-DEEE` pour un vantail motorisé ou une serrure électronique vendue avec la fenêtre. Une ligne `eco` par éco-organisme, avec son `scheme` (spec §9.7) ; le montant n'est jamais mêlé à un prix. La liste des codes de schéma de [vocabulary.json](vocabulary.json) est indicative.

## Performances et certifications

`performances` recommandées (spec §4.5). Les identifiants sont RECOMMANDÉS, pas obligatoires ; un tarif n'annonce que les valeurs que sa source annonce, et écrit l'unité et la norme de la source. Une valeur qui dépend du vitrage ou de la taille est une table ou un `match`, et vaut `null` quand la source ne la donne pas pour la configuration.

| Identifiant | Sens | Unité | Norme usuelle | Valeur |
|---|---|---|---|---|
| `uw` | coefficient de transmission thermique de la fenêtre entière | `unitText` `W/(m²·K)` | EN ISO 10077-1 | nombre |
| `ug` | coefficient de transmission thermique du vitrage | `unitText` `W/(m²·K)` | EN 673 | nombre |
| `sw` | facteur solaire | aucune (rapport de 0 à 1) | EN 410 | nombre |
| `tlw` | transmission lumineuse | aucune (rapport de 0 à 1) | EN 410 | nombre |
| `acoustic` | affaiblissement acoustique Rw+Ctr | `2N` (décibel) | EN ISO 10140 | nombre |
| `aev` | perméabilité à l'air, étanchéité à l'eau, résistance au vent | aucune | EN 12207, EN 12208, EN 12210 | texte tel que `A*4 E*7B V*A2` |
| `burglar` | classe de résistance à l'effraction | aucune | EN 1627 | texte tel que `RC2` |

Aucun code de la Recommandation 20 n'est donné ici pour `W/(m²·K)` : l'écrire dans `unitText` sauf si l'on a vérifié qu'un code existe. `certifications` recommandées (spec §4.6), par `scheme` : `CE` (avec la norme harmonisée de la famille de produits en `reference`, `EN 14351-1`), `NF` et `ACOTHERM` (avec leur `level`, par exemple `Th11 AC1`), `CEKAL` pour le vitrage, `QUALICOAT` pour un dormant en aluminium laqué, et `ISO-9001` sur le `supplier`. N'écrire une marque que si la source l'annonce.

## Descriptions

Les tarifs de menuiserie ont souvent une ligne courte de catalogue et un texte technique long. `default` porte la ligne courte, `simple` une formulation claire pour le client final, `detailed` le texte technique (performances thermiques et acoustiques, normes) et `factory` les notes de l'atelier (références de quincaillerie, tolérances). Quand le tarif papier n'a qu'un texte, on garde une simple chaîne : on n'invente jamais les variantes. Voir la spec §2.6.
