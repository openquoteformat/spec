# OpenQuote Format 0.4 — Annexe A : Référence des fonctions (brouillon de travail)

Statut : **brouillon de travail 0.4**. Ce fichier est le miroir français de [annex-a-functions.md](../en/annex-a-functions.md), qui est le texte normatif ; en cas de différence, le texte anglais prévaut. Il est généré à partir de `print/0.4/functions.json` (licence CC0-1.0) par `guides/tools/make-function-reference.mjs` : ne pas le modifier à la main.

Cette annexe liste toutes les balises et tous les filtres qu'un moteur de rendu d'impression DOIT fournir aux gabarits de la partie 3 (§5), avec leurs paramètres, le HTML qu'ils écrivent, les droits dont ils ont besoin (partie 3 §3.4) et au moins un exemple avec sa sortie attendue. Les noms sont anglais ; chacun a un alias français, et un moteur DOIT accepter les deux (partie 3 §5.1). Un paramètre a lui aussi un nom anglais et un alias français.

Les fonctions de la catégorie « Gabarits de bons » (A.5.10) sont celles qu'un moteur de rendu de bons DOIT fournir aux gabarits des bons de la partie 4 (§8), en plus des fonctions de la partie 3 que la partie 4 §8.7 autorise ; elles lisent le plan de remplissage, jamais le tarif ni la commande, et n'écrivent aucun montant.

Sommaire: A.1 Conventions · A.2 Index · A.3 Formats de nombre · A.4 Sources de valeurs · A.5 Fonctions

---

## A.1 Conventions

- Une **balise** s'écrit `{% nom paramètre: valeur, … %}` ; un **filtre** s'écrit `{{ valeur | nom: paramètre, … }}` (partie 3 §5.1).
- Un paramètre écrit sans son nom se lit comme le paramètre dont la position est donnée dans le tableau (la position 0 est la valeur d'un filtre).
- « Obligatoire » veut dire que la fonction donne une erreur visible sans lui (partie 3 §5.6). Un défaut est la valeur employée quand le paramètre est absent.
- Les exemples s'exécutent sur le paquet nommé dans chaque exemple (`examples/…` de ce dépôt), avec les montants que donne le lecteur de référence. Les sorties se comparent comme du DOM, non comme du texte : l'ordre des attributs et les espaces entre éléments ne comptent pas. Une sortie qui est une liste de fragments (« contient ») est vraie quand chaque fragment se trouve dans le résultat.
- Dans le rendu français d'un exemple, la langue du document est `fr` ; les textes et les formats de nombre suivent la partie 3 §7.7.

## A.2 Index

| Fonction | Alias français | Genre | Catégorie | Droits |
|---|---|---|---|---|
| [`product`](#fn-filter-product) | `produit` | filtre | Retrouver des éléments du tarif | `tariff.read` |
| [`article`](#fn-filter-article) | `article` | filtre | Retrouver des éléments du tarif | `tariff.read` |
| [`label`](#fn-filter-label) | `libelle` | filtre | Retrouver des éléments du tarif | `tariff.read` |
| [`exists`](#fn-filter-exists) | `existe` | filtre | Retrouver des éléments du tarif | `tariff.read` |
| [`amount`](#fn-filter-amount) | `montant` | filtre | Montants | `tariff.read`, `price.compute` |
| [`minimum`](#fn-filter-minimum) | `minimum` | filtre | Montants | `tariff.read`, `price.compute` |
| [`surcharge`](#fn-filter-surcharge) | `valeur` | filtre | Montants | `tariff.read`, `price.compute` |
| [`price`](#fn-tag-price) | `prix` | balise | Montants | `tariff.read`, `price.compute` |
| [`from`](#fn-tag-from) | `depuis` | balise | Montants | `tariff.read`, `price.compute` |
| [`euros`](#fn-filter-euros) | `euros` | filtre | Formats de nombre et d'unité | aucun |
| [`per_m2`](#fn-filter-per_m2) | `au_m2` | filtre | Formats de nombre et d'unité | aucun |
| [`per_lm`](#fn-filter-per_lm) | `par_ml` | filtre | Formats de nombre et d'unité | aucun |
| [`mm`](#fn-filter-mm) | `mm` | filtre | Formats de nombre et d'unité | aucun |
| [`m`](#fn-filter-m) | `m` | filtre | Formats de nombre et d'unité | aucun |
| [`percent`](#fn-filter-percent) | `pourcent` | filtre | Formats de nombre et d'unité | aucun |
| [`number`](#fn-filter-number) | `nombre` | filtre | Formats de nombre et d'unité | aucun |
| [`explain`](#fn-filter-explain) | `explication` | filtre | Explications et exemples chiffrés | `tariff.read` |
| [`explain`](#fn-tag-explain) | `explication` | balise | Explications et exemples chiffrés | `tariff.read` |
| [`example`](#fn-tag-example) | `exemple` | balise | Explications et exemples chiffrés | `tariff.read`, `price.compute` |
| [`option`](#fn-tag-option) | `option` | balise | Options | `tariff.read`, `price.compute` |
| [`options`](#fn-tag-options) | `options` | balise | Options | `tariff.read`, `price.compute` |
| [`swatch`](#fn-tag-swatch) | `nuancier` | balise | Options | `tariff.read`, `price.compute` |
| [`grid`](#fn-tag-grid) | `grille` | balise | Tableaux | `tariff.read`, `price.compute` |
| [`matrix`](#fn-filter-matrix) | `matrice` | filtre | Tableaux | `tariff.read`, `price.compute` |
| [`cell`](#fn-filter-cell) | `cellule` | filtre | Tableaux | aucun |
| [`price_text`](#fn-filter-price_text) | `texte_prix` | filtre | Tableaux | aucun |
| [`img`](#fn-filter-img) | `img` | filtre | Images | aucun |
| [`image`](#fn-tag-image) | `image` | balise | Images | aucun |
| [`banner`](#fn-tag-banner) | `bandeau` | balise | Petites marques et notes | aucun |
| [`legend`](#fn-tag-legend) | `legende` | balise | Petites marques et notes | aucun |
| [`dot`](#fn-tag-dot) | `pastille` | balise | Petites marques et notes | aucun |
| [`new`](#fn-tag-new) | `nouveau` | balise | Petites marques et notes | aucun |
| [`noteref`](#fn-tag-noteref) | `renvoi` | balise | Petites marques et notes | aucun |
| [`star`](#fn-tag-star) | `etoile` | balise | Petites marques et notes | aucun |
| [`arrow`](#fn-tag-arrow) | `fleche` | balise | Petites marques et notes | aucun |
| [`manual`](#fn-tag-manual) | `libre` | balise | Petites marques et notes | aucun |
| [`qrcode`](#fn-tag-qrcode) | `qrcode` | balise | Fonctions de document (QR code, champs PDF) | aucun |
| [`qrcode`](#fn-filter-qrcode) | `qrcode` | filtre | Fonctions de document (QR code, champs PDF) | aucun |
| [`field`](#fn-tag-field) | `champ` | balise | Fonctions de document (QR code, champs PDF) | `forms.fill` |
| [`slot`](#fn-tag-slot) | `zone` | balise | Gabarits de bons (partie 4 : cases, cases à cocher, choix, lignes, légende des codes) | `forms.fill` |
| [`tick`](#fn-tag-tick) | `coche` | balise | Gabarits de bons (partie 4 : cases, cases à cocher, choix, lignes, légende des codes) | `forms.fill` |
| [`pick`](#fn-tag-pick) | `choix` | balise | Gabarits de bons (partie 4 : cases, cases à cocher, choix, lignes, légende des codes) | `forms.fill` |
| [`rows`](#fn-tag-rows) | `lignes` | balise | Gabarits de bons (partie 4 : cases, cases à cocher, choix, lignes, légende des codes) | aucun |
| [`codes`](#fn-tag-codes) | `codes` | balise | Gabarits de bons (partie 4 : cases, cases à cocher, choix, lignes, légende des codes) | aucun |

## A.3 Formats de nombre

`euros`, `per_m2`, `per_lm`, `mm`, `m`, `percent`, `number`.

## A.4 Sources de valeurs

| source | |
|---|---|
| `products` | Identifiants, codes article et libellés des produits du tarif. |
| `article-codes` | Tous les codes article connus : produits (`orderCode`) et valeurs (`code`). |
| `properties` | Propriétés d'un produit (dépend de `product`). |
| `values` | Valeurs d'une propriété choisie (dépend de `product` et de la propriété). |
| `option-paths` | Tous les chemins « produit.propriété.valeur » du tarif. |
| `dimensions` | Valeurs de largeur et de hauteur du tableau de prix du produit (dépend de `product`). |
| `assignments` | Couples « propriété=valeur » possibles pour un produit. |
| `formats` | Formats de montant : euros, per_m2, per_lm, mm, m, percent, number. |
| `css-classes` | Les classes `oqf-*` du contrat (partie 3 §4.3) et les classes que le modèle déclare. |

## A.5 Fonctions

### A.5.1 Retrouver des éléments du tarif

#### `product` (filtre) <a id="fn-filter-product"></a>

Alias français: `produit` · Droits: `tariff.read`

Trouve un produit du tarif par son identifiant, son code article ou son libellé. Écrit seul, il s'affiche comme son libellé. Il donne un objet : `id`, `code`, `label`, `technical_label`, `dimensions`, `ranges`, `properties`.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `product` | oui |  | source `products` | Ce qu'on cherche (texte). |

Position: 0: `value`

**Écrit**: L'objet produit ; écrit, son libellé (niveau `simple`). (genre: `object`)

**Exemples**

Le libellé d'un produit. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | product }}
```

Sortie:

```html
Volet roulant pour une fenêtre existante, lames de 37 mm
```

Champs de l'objet, trouvé par son code article. (Paquet: `examples/roller-shutter`)

```liquid
{% assign p = "VR37" | product %}{{ p.id }}
```

Sortie:

```html
vr_alu37
```

#### `article` (filtre) <a id="fn-filter-article"></a>

Alias français: `article` · Droits: `tariff.read`

Trouve un article par son CODE ARTICLE : un produit (la partie littérale de son `orderCode`, avant le premier paramètre) ou une valeur de propriété (son `code`). Un code de la forme « CODE-LARGEURxHAUTEUR » donne aussi les dimensions. Il donne un objet : `type`, `code`, `label`, `product`, `property`, `value`, `width`, `height`.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `code` | `code` | `article-code` | oui |  | source `article-codes` | Le code article. |

Position: 0: `code`

**Écrit**: L'objet article ; écrit, son libellé. (genre: `object`)

**Exemples**

Le libellé d'un produit d'après son code. (Paquet: `examples/roller-shutter`)

```liquid
{{ "VR37" | article }}
```

Sortie:

```html
Volet roulant pour une fenêtre existante, lames de 37 mm
```

Les dimensions lues dans le code. (Paquet: `examples/roller-shutter`)

```liquid
{% assign a = "VR37-1200x1500" | article %}{{ a.width }} x {{ a.height }}
```

Sortie:

```html
1200 x 1500
```

#### `label` (filtre) <a id="fn-filter-label"></a>

Alias français: `libelle` · Droits: `tariff.read`

Le libellé lisible d'un produit, d'un article ou d'un chemin d'option « produit.propriété.valeur », dans la langue du document (niveau `simple`).

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `product-or-option` | oui |  | source `option-paths` | Produit, code article ou chemin d'option. |

Position: 0: `value`

**Écrit**: Le libellé. (genre: `text`)

**Exemples**

Le libellé d'une valeur. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.operation.radio" | label }}
```

Sortie:

```html
Moteur avec télécommande
```

#### `exists` (filtre) <a id="fn-filter-exists"></a>

Alias français: `existe` · Droits: `tariff.read`

Vrai quand le produit, le code article ou le chemin d'option existe dans le tarif (pour un `{% if %}`).

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` | oui |  |  | Ce qu'on cherche. |

Position: 0: `value`

**Écrit**: `true` ou `false`. (genre: `boolean`)

**Exemples**

Un test d'existence. (Paquet: `examples/roller-shutter`)

```liquid
{% if "vr_alu37.operation.radio" | exists %}yes{% else %}no{% endif %}
```

Sortie:

```html
yes
```

### A.5.2 Montants

#### `amount` (filtre) <a id="fn-filter-amount"></a>

Alias français: `montant` · Droits: `tariff.read`, `price.compute`

Le prix d'un produit (son total unitaire, partie 1 §12) pour des dimensions et des choix, calculé par le lecteur. Seul, c'est le texte décimal (« 388.00 »), utilisable dans une comparaison ou une somme ; formaté par `euros`, `number` ou un autre filtre de format, il devient un élément MARQUÉ (`data-amount`, `data-product`, `data-input`, `data-via="filter"`) que le contrôle rejoue et compte dans `filters.amounts`.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (dépend de `product`, `property`); toute propriété du produit | N'importe quelle propriété du produit peut être donnée par son propre nom (« operation: "radio" »). |

Position: 0: `product`, 1: `width`, 2: `height`, 3: `options`

**Écrit**: Un texte décimal (« 388.00 ») ; formaté, un `<span class="oqf-price" data-oqf="filter">` marqué. (genre: `text`)

**Exemples**

Le texte décimal du prix. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | amount: width: 1200, height: 1500 }}
```

Sortie:

```html
199.00
```

Avec un choix, mis en forme. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | amount: width: 1200, height: 1500, operation: "radio" | euros }}
```

Sortie:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00" data-via="filter">388,00 €</span>
```

#### `minimum` (filtre) <a id="fn-filter-minimum"></a>

Alias français: `minimum` · Droits: `tariff.read`, `price.compute`

Le plus petit prix d’un produit, celui de « à partir de » : le plus petit total unitaire d’un article fabricable. Fixer une dimension ou un choix restreint la recherche. S’il ne peut pas être calculé de façon sûre, une erreur. Formaté par un filtre de format, c’est un élément marqué, rejoué par le contrôle (comme pour `amount`).

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (dépend de `product`, `property`); toute propriété du produit | N'importe quelle propriété du produit peut être donnée par son propre nom (« operation: "radio" »). |

Position: 0: `product`, 1: `width`, 2: `height`, 3: `options`

**Écrit**: Un texte décimal (« 388.00 ») ; formaté, un `<span class="oqf-price" data-oqf="filter">` marqué. (genre: `text`)

**Exemples**

Le plus petit prix d’un article du produit. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | minimum }}
```

Sortie:

```html
150.00
```

Avec la largeur fixée à 2000. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | minimum: width: 2000 | euros }}
```

Sortie:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":2000,"height":1000}' data-amount="226.00" data-via="filter">226,00 €</span>
```

#### `surcharge` (filtre) <a id="fn-filter-surcharge"></a>

Alias français: `valeur` · Droits: `tariff.read`, `price.compute`

La plus-value d'une option « produit.propriété.valeur » (le montant de sa ligne) pour des dimensions et des choix. Seule, un texte décimal ; formatée par un filtre de format, un élément marqué rejoué par le contrôle (comme pour `amount`).

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `path` | `chemin` | `option-path` | oui |  | source `option-paths` | Chemin « produit.propriété.valeur » (première valeur, sans nom, ou `path:`). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |

Position: 0: `path`, 1: `width`, 2: `height`, 3: `options`

**Écrit**: Un texte décimal (« 388.00 ») ; formaté, un `<span class="oqf-price" data-oqf="filter">` marqué. (genre: `text`)

**Exemples**

Une plus-value fixe. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.operation.radio" | surcharge: width: 1200, height: 1500 | euros }}
```

Sortie:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation" data-via="filter">189,00 €</span>
```

Une plus-value qui est un pourcentage du prix de base. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.slat_color.grey" | surcharge: width: 1200, height: 1500 | euros }}
```

Sortie:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"grey"}' data-amount="15.92" data-line="slat_color" data-via="filter">15,92 €</span>
```

#### `price` (balise) <a id="fn-tag-price"></a>

Alias français: `prix` · Droits: `tariff.read`, `price.compute`

Écrit le prix d’un produit pour des dimensions et des choix, calculé par le lecteur, et le marque (`data-amount`) : son total unitaire, ou avec `price: "base"` son prix de base seul (les lignes `base` et celles des choix donnés), pour un produit avec ou sans tableau de prix. Un montant sans prix (dimension non réalisable, choix refusé) devient une erreur visible.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Autre façon de désigner le produit : son code article, avec les dimensions quand il a la forme « CODE-LARGEURxHAUTEUR » (« VR37-1200x1500 »). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `components` | `composants` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix faits à l'intérieur des composants d'un produit composé, « front_wheel.rim=carbon,rear_wheel.tyre.model=road » : la première instance de chaque composant ; un composant nommé seul (« front_wheel=wheel ») choisit son produit. Ils voyagent dans `data-input` sous la clé `components`. |
| `format` | `format` | `format` |  | `"euros"` | source `formats` | Format du montant. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (dépend de `product`, `property`); toute propriété du produit | N'importe quelle propriété du produit peut être donnée par son propre nom (« operation: "radio" »). |
| `price` | `price` | `choice` |  |  | parmi `base`, `total` | Quel prix : "total" (par défaut) le total unitaire, "base" le prix de base seul. |

**Écrit**: Un `span` portant `data-amount`, `data-product` et `data-input`. Classes: `oqf-price`. (genre: `inline`)

**Exemples**

Un volet avec moteur radio. (Paquet: `examples/roller-shutter`)

```liquid
{% price product: "vr_alu37", width: 1200, height: 1500, options: "operation=radio" %}
```

Sortie:

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00">388,00 €</span>
```

Par code article, avec les dimensions dans le code. (Paquet: `examples/roller-shutter`)

```liquid
{% price article: "VR37-1200x1500" %}
```

Sortie:

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37" data-input='{"width":1200,"height":1500}' data-amount="199.00">199,00 €</span>
```

#### `from` (balise) <a id="fn-tag-from"></a>

Alias français: `depuis` · Droits: `tariff.read`, `price.compute`

Écrit « à partir de » suivi du plus petit prix du produit : le plus petit total unitaire d’un article fabricable, sur les dimensions des tableaux, les choix, les composants et les autres nombres. S’il ne peut pas être calculé de façon sûre dans un temps raisonnable, une erreur : jamais un prix qui n’est peut-être pas le plus petit. L’élément porte la saisie de cet article, pour que le contrôle puisse la rejouer.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Autre façon de désigner le produit : son code article, avec les dimensions quand il a la forme « CODE-LARGEURxHAUTEUR » (« VR37-1200x1500 »). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `format` | `format` | `format` |  | `"euros"` | source `formats` | Format du montant. |
| `text` | `texte` | `text` |  | `"from"` |  | Texte avant le montant (« from » en anglais, « à partir de » en français). |
| `detail` | `detail` | `boolean` |  | `false` |  | Ajoute entre parenthèses les dimensions de la case la moins chère. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (dépend de `product`, `property`); toute propriété du produit | N'importe quelle propriété du produit peut être donnée par son propre nom (« operation: "radio" »). |

**Écrit**: Un `span` avec le texte et un montant marqué. Classes: `oqf-from`, `oqf-price`. (genre: `inline`)

**Exemples**

Un prix « à partir de ». (Paquet: `examples/roller-shutter`)

```liquid
{% from product: "vr_alu37" %}
```

Sortie:

```html
<span class="oqf-from" data-oqf="from">à partir de <span class="oqf-price" data-product="vr_alu37" data-input='{"width":800,"height":1000}' data-amount="150.00">150,00 €</span></span>
```

Avec les dimensions de la case la moins chère. (Paquet: `examples/roller-shutter`)

```liquid
{% from product: "vr_alu37", detail: true %}
```

Sortie:

```html
<span class="oqf-from" data-oqf="from">à partir de <span class="oqf-price" data-product="vr_alu37" data-input='{"width":800,"height":1000}' data-amount="150.00">150,00 €</span> (800 × 1 000 mm)</span>
```

### A.5.3 Formats de nombre et d'unité

#### `euros` (filtre) <a id="fn-filter-euros"></a>

Alias français: `euros` · Droits: aucun

Un montant en euros, avec les séparateurs de la langue du document et une espace insécable avant le symbole.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | oui |  |  | Le nombre à formater (texte décimal du lecteur, ou nombre). |
| `short` | `court` | `boolean` |  | `false` |  | « 790 € » au lieu de « 790,00 € » quand les centimes sont nuls. |

Position: 0: `value`, 1: `short`

**Écrit**: Le texte mis en forme. (genre: `text`)

**Exemples**

Un séparateur de milliers. (Paquet: `examples/roller-shutter`)

```liquid
{{ 1027.76 | euros }}
```

Sortie:

```html
1 027,76 €
```

Forme courte sans centimes. (Paquet: `examples/roller-shutter`)

```liquid
{{ 790 | euros: true }}
```

Sortie:

```html
790 €
```

#### `per_m2` (filtre) <a id="fn-filter-per_m2"></a>

Alias français: `au_m2` · Droits: aucun

Un montant au mètre carré.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | oui |  |  | Le nombre à formater (texte décimal du lecteur, ou nombre). |
| `short` | `court` | `boolean` |  | `false` |  | « 790 € » au lieu de « 790,00 € » quand les centimes sont nuls. |

Position: 0: `value`, 1: `short`

**Écrit**: Le texte mis en forme. (genre: `text`)

**Exemples**

Un tarif au m². (Paquet: `examples/roller-shutter`)

```liquid
{{ 38 | per_m2 }}
```

Sortie:

```html
38,00 €/m²
```

#### `per_lm` (filtre) <a id="fn-filter-per_lm"></a>

Alias français: `par_ml` · Droits: aucun

Un montant au mètre linéaire (« €/lm » en anglais, « €/ml » en français).

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | oui |  |  | Le nombre à formater (texte décimal du lecteur, ou nombre). |
| `short` | `court` | `boolean` |  | `false` |  | « 790 € » au lieu de « 790,00 € » quand les centimes sont nuls. |

Position: 0: `value`, 1: `short`

**Écrit**: Le texte mis en forme. (genre: `text`)

**Exemples**

Un tarif au mètre linéaire. (Paquet: `examples/roller-shutter`)

```liquid
{{ 12.5 | per_lm }}
```

Sortie:

```html
12,50 €/ml
```

#### `mm` (filtre) <a id="fn-filter-mm"></a>

Alias français: `mm` · Droits: aucun

Une longueur en millimètres.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | oui |  |  | Le nombre à formater (texte décimal du lecteur, ou nombre). |

Position: 0: `value`

**Écrit**: Le texte mis en forme. (genre: `text`)

**Exemples**

Millimètres. (Paquet: `examples/roller-shutter`)

```liquid
{{ 1200 | mm }}
```

Sortie:

```html
1 200 mm
```

#### `m` (filtre) <a id="fn-filter-m"></a>

Alias français: `m` · Droits: aucun

Des millimètres convertis en mètres.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | oui |  |  | Le nombre à formater (texte décimal du lecteur, ou nombre). |

Position: 0: `value`

**Écrit**: Le texte mis en forme. (genre: `text`)

**Exemples**

Mètres. (Paquet: `examples/roller-shutter`)

```liquid
{{ 1200 | m }}
```

Sortie:

```html
1,2 m
```

#### `percent` (filtre) <a id="fn-filter-percent"></a>

Alias français: `pourcent` · Droits: aucun

Un pourcentage, avec seulement les décimales utiles.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | oui |  |  | Le nombre à formater (texte décimal du lecteur, ou nombre). |

Position: 0: `value`

**Écrit**: Le texte mis en forme. (genre: `text`)

**Exemples**

Un pourcentage. (Paquet: `examples/roller-shutter`)

```liquid
{{ 12.5 | percent }}
```

Sortie:

```html
12,5 %
```

#### `number` (filtre) <a id="fn-filter-number"></a>

Alias français: `nombre` · Droits: aucun

Un nombre avec les séparateurs de la langue, et un nombre de décimales.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | oui |  |  | Le nombre à formater (texte décimal du lecteur, ou nombre). |
| `decimals` | `decimales` | `integer` |  | `2` |  | Nombre de décimales. |

Position: 0: `value`, 1: `decimals`

**Écrit**: Le texte mis en forme. (genre: `text`)

**Exemples**

Deux décimales. (Paquet: `examples/roller-shutter`)

```liquid
{{ 1242.5 | number: 2 }}
```

Sortie:

```html
1 242,50
```

### A.5.4 Explications et exemples chiffrés

#### `explain` (filtre) <a id="fn-filter-explain"></a>

Alias français: `explication` · Droits: `tariff.read`

Une phrase en clair qui explique comment se forme le prix d'un produit ou d'une option, écrite depuis les formes de prix du tarif (partie 3 §7.6). Texte sans balise.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `product-or-option` | oui |  | source `option-paths` | Produit, code article ou chemin d'option. |

Position: 0: `value`

**Écrit**: La phrase. (genre: `text`)

**Exemples**

Comment se forme le prix de base. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | explain }}
```

Sortie:

```html
Le prix se lit dans un tableau selon la hauteur et la largeur. Une dimension comprise entre deux valeurs du tableau prend la valeur supérieure.
```

Comment s'applique un tarif à la surface. (Paquet: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.insect_screen" | explain }}
```

Sortie:

```html
38,00 € le m², surface arrondie au 0,5 m² supérieur, minimum facturé 1 m².
```

#### `explain` (balise) <a id="fn-tag-explain"></a>

Alias français: `explication` · Droits: `tariff.read`

L'explication d'un prix en bloc de paragraphes : les phrases de `explain`, un paragraphe chacune. Quand la forme de prix est une formule, la balise n'invente pas de phrase : elle renvoie à un exemple.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `path` | `chemin` | `product-or-option` |  |  | source `option-paths` | Produit, code article ou chemin d'option (première valeur, ou `product:`). |
| `product` | `produit` | `product` |  |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |

Position: 0: `path`

**Écrit**: Un `div` avec les paragraphes. Classes: `oqf-explain`. (genre: `block`)

**Exemples**

L'explication du prix de base. (Paquet: `examples/roller-shutter`)

```liquid
{% explain "vr_alu37" %}
```

Sortie:

```html
<div class="oqf-explain" data-oqf="explain"><p>Le prix se lit dans un tableau selon la hauteur et la largeur. Une dimension comprise entre deux valeurs du tableau prend la valeur supérieure.</p></div>
```

#### `example` (balise) <a id="fn-tag-example"></a>

Alias français: `exemple` · Droits: `tariff.read`, `price.compute`

Un exemple de calcul : les lignes de prix et le total, évalués par le lecteur pour une saisie donnée, jamais écrits à la main. Les lignes de nature `eco` viennent après le total (partie 1 §9.7). Un produit composé montre une ligne par composant, après ses propres lignes (le total de l'instance, marqué `data-component`), de sorte que les lignes s'additionnent au total.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Autre façon de désigner le produit : son code article, avec les dimensions quand il a la forme « CODE-LARGEURxHAUTEUR » (« VR37-1200x1500 »). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `components` | `composants` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix faits à l'intérieur des composants d'un produit composé, « front_wheel.rim=carbon,rear_wheel.tyre.model=road » : la première instance de chaque composant ; un composant nommé seul (« front_wheel=wheel ») choisit son produit. Ils voyagent dans `data-input` sous la clé `components`. |
| `input` | `saisie` | `object` |  |  | source `assignments` (dépend de `product`) | Une saisie complète : texte « width=1200,height=1500,… » ou objet Liquid. |
| `title` | `titre` | `text` |  |  |  | Légende ou titre (par défaut tiré du produit). |
| `total` | `total` | `text` |  | `"Total excl. VAT"` |  | Libellé de la ligne de total. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (dépend de `product`, `property`); toute propriété du produit | N'importe quelle propriété du produit peut être donnée par son propre nom (« operation: "radio" »). |

**Écrit**: Un `div` avec un tableau de lignes. Classes: `oqf-example`, `oqf-example__title`, `oqf-example__lines`, `oqf-example__total`, `oqf-example__component`, `oqf-example__eco`, `oqf-price`. (genre: `block`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `product`.

**Exemples**

Un volet avec moteur radio, télécommande, tablier gris et moustiquaire. (Paquet: `examples/roller-shutter`)

```liquid
{% example product: "vr_alu37", width: 2300, height: 2100, operation: "radio", remote: "five", slat_color: "grey", insect_screen: true %}
```

Sortie:

```html
<div class="oqf-example" data-oqf="example"><p class="oqf-example__title">Exemple de calcul</p><table class="oqf-example__lines"><tbody><tr><td>Volet roulant, lames alu 37</td><td class="oqf-price" data-amount="416.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="base">416,00 €</td></tr><tr><td>Manœuvre: Moteur radio</td><td class="oqf-price" data-amount="189.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="operation">189,00 €</td></tr><tr><td>Télécommande: 5 canaux</td><td class="oqf-price" data-amount="39.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="remote">39,00 €</td></tr><tr><td>Couleur du tablier: Gris anthracite</td><td class="oqf-price" data-amount="33.28" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="slat_color">33,28 €</td></tr><tr><td>Moustiquaire intégrée</td><td class="oqf-price" data-amount="190.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="insect_screen">190,00 €</td></tr><tr class="oqf-example__total"><td>Total H.T.</td><td class="oqf-price" data-amount="867.28" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}'>867,28 €</td></tr><tr class="oqf-example__eco"><td>Éco-contribution</td><td class="oqf-price" data-amount="2.10" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="eco">2,10 €</td></tr></tbody></table></div>
```

### A.5.5 Options

#### `option` (balise) <a id="fn-tag-option"></a>

Alias français: `option` · Droits: `tariff.read`, `price.compute`

Écrit une option : son libellé et sa plus-value sur le prix de base, calculée par le lecteur quand les dimensions sont données (ou quand le prix est constant). Une valeur gratuite s’écrit « Inclus » sans montant ; une valeur qui ne s’applique pas là est dite telle, jamais « Inclus » ; une valeur limitée à certaines dimensions ou certains choix, ou montée d’office pour certains, porte une mention.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `path` | `chemin` | `option-path` | oui |  | source `option-paths` | Chemin « produit.propriété.valeur » (première valeur, sans nom, ou `path:`). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `display` | `affichage` | `list` |  | `"full"` | parmi `full`, `label`, `price` | Ce qui est écrit. |
| `format` | `format` | `format` |  | `"euros"` | source `formats` | Format du montant. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |

Position: 0: `path`

**Écrit**: Un `span` avec le libellé et une plus-value marquée. Classes: `oqf-option`, `oqf-option__label`, `oqf-option__price`, `oqf-price`. (genre: `inline`)

**Exemples**

Le libellé et la plus-value d'un moteur. (Paquet: `examples/roller-shutter`)

```liquid
{% option "vr_alu37.operation.radio", width: 1200, height: 1500 %}
```

Sortie:

```html
<span class="oqf-option" data-oqf="option"><span class="oqf-option__label">Moteur avec télécommande</span> <span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation">+ 189,00 €<small class="oqf-option__limit"> (d’office pour certaines dimensions ou certains choix)</small></span></span>
```

La plus-value seule. (Paquet: `examples/roller-shutter`)

```liquid
{% option "vr_alu37.operation.radio", width: 1200, height: 1500, display: "price" %}
```

Sortie:

```html
<span class="oqf-option" data-oqf="option"><span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation">+ 189,00 €<small class="oqf-option__limit"> (d’office pour certaines dimensions ou certains choix)</small></span></span>
```

#### `options` (balise) <a id="fn-tag-options"></a>

Alias français: `options` · Droits: `tariff.read`, `price.compute`

Un tableau de toutes les valeurs d’une propriété du produit (libellé, plus-value sur le prix de base calculée par le lecteur quand les dimensions sont données ; « Inclus » et les mentions sont ceux de `option`). Sans `property`, toutes les plus-values du produit.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `property` | `propriete` | `property` |  |  | source `properties` (dépend de `product`) | La propriété (identifiant ou libellé). Absente : toutes les plus-values du produit. |
| `include` | `inclure` | `list-of-values` |  |  |  | Propriétés à garder (sans `property`). |
| `exclude` | `exclure` | `list-of-values` |  |  |  | Propriétés à écarter. |
| `columns` | `colonnes` | `integer` |  |  |  | Nombre de colonnes de texte. |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `title` | `titre` | `text` |  |  |  | Légende ou titre (par défaut tiré du produit). |
| `limit` | `limite` | `integer` |  |  |  | Nombre maximal de lignes. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |

**Écrit**: Un `table` de lignes libellé / plus-value. Classes: `oqf-options`, `oqf-option__label`, `oqf-option__price`, `oqf-option__included`, `oqf-price`. (genre: `block`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `product`, `choice`.

**Exemples**

Les manœuvres du volet, avec leur plus-value. (Paquet: `examples/roller-shutter`)

```liquid
{% options product: "vr_alu37", property: "operation", width: 1200, height: 1500 %}
```

Sortie:

```html
<table class="oqf-options" data-oqf="options"><caption>Comment ouvrir le volet</caption><tbody><tr><td class="oqf-option__label">Sangle à tirer</td><td class="oqf-option__included" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"strap"}' data-property="operation">Inclus<small class="oqf-option__limit"> (selon les dimensions ou les choix)</small></td></tr><tr><td class="oqf-option__label">Manivelle à tourner</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"crank"}' data-amount="45.00" data-line="operation">+ 45,00 €</td></tr><tr><td class="oqf-option__label">Moteur avec interrupteur</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"wired"}' data-amount="129.00" data-line="operation">+ 129,00 €</td></tr><tr><td class="oqf-option__label">Moteur avec télécommande</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation">+ 189,00 €<small class="oqf-option__limit"> (d’office pour certaines dimensions ou certains choix)</small></td></tr><tr><td class="oqf-option__label">Moteur solaire, sans câble à tirer</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"solar"}' data-amount="349.00" data-line="operation">+ 349,00 €<small class="oqf-option__limit"> (selon les dimensions ou les choix)</small></td></tr></tbody></table>
```

#### `swatch` (balise) <a id="fn-tag-swatch"></a>

Alias français: `nuancier` · Droits: `tariff.read`, `price.compute`

Des pastilles de couleur pour les valeurs d'une propriété à choix, chacune avec sa plus-value quand les dimensions sont données. La couleur d'une valeur vient de `swatches` du thème (identifiant de valeur vers couleur), ou du `color` ou `hex` de la valeur dans le tarif ; une pastille neutre sinon.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `property` | `propriete` | `property` | oui |  | source `properties` (dépend de `product`) | Une propriété du produit (identifiant ou libellé). |
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Largeur en millimètres. Une dimension entre deux valeurs du tableau prend la valeur supérieure quand le tableau le dit. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (dépend de `product`) | Hauteur en millimètres. |
| `columns` | `colonnes` | `integer` |  | `4` |  | Nombre de colonnes de texte. |
| `limit` | `limite` | `integer` |  |  |  | Nombre maximal de lignes. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |

Position: 0: `property`

**Écrit**: Un `ul` de cases. Classes: `oqf-swatch`, `oqf-swatch__cell`, `oqf-swatch__dot`, `oqf-swatch__label`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `property`.

**Exemples**

Les coloris du tablier, avec leur plus-value pour 1200 × 1500. (Paquet: `examples/roller-shutter`)

```liquid
{% swatch "slat_color", product: "vr_alu37", width: 1200, height: 1500, columns: 3 %}
```

Sortie:

```html
<ul class="oqf-swatch" data-oqf="swatch" data-product="vr_alu37" data-property="slat_color" style="--oqf-columns:3"><li class="oqf-swatch__cell" data-value="white"><i class="oqf-swatch__dot" style="background:#f1f0ea"></i><span class="oqf-swatch__label">Blanc</span> <span class="oqf-option__included" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"white"}' data-property="slat_color">Inclus</span></li><li class="oqf-swatch__cell" data-value="grey"><i class="oqf-swatch__dot" style="background:#8b8c8d"></i><span class="oqf-swatch__label">Gris anthracite</span> <span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"grey"}' data-amount="15.92" data-line="slat_color">+ 15,92 €</span></li><li class="oqf-swatch__cell" data-value="oak"><i class="oqf-swatch__dot" style="background:#8b5a2b"></i><span class="oqf-swatch__label">Chêne doré</span> <span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"oak"}' data-amount="24.88" data-line="slat_color">+ 24,88 €</span></li></ul>
```

### A.5.6 Tableaux

#### `grid` (balise) <a id="fn-tag-grid"></a>

Alias français: `grille` · Droits: `tariff.read`, `price.compute`

La grille de prix de base d’un produit : entière, une tranche de dimensions, ou pour des choix fixés. Chaque case est le prix de base calculé par le lecteur (les lignes `base`, et celles des choix donnés dans `options`), jamais une option comprise sans le dire ; la grille dit ce qui s’ajoute. Une case n’est vide que si aucun choix ne permet de faire l’article à ces dimensions. `price: "total"` imprime à la place le total unitaire avec les choix par défaut, et dit ce qu’il comprend.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | oui |  | source `products` | Un produit du tarif : son identifiant, son code article ou son libellé (« vr_alu37 », « VR37 »). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Autre façon de désigner le produit : son code article, avec les dimensions quand il a la forme « CODE-LARGEURxHAUTEUR » (« VR37-1200x1500 »). |
| `widths` | `largeurs` | `range` |  |  | source `dimensions` (dépend de `product`) | Colonnes à garder : une plage « 800-1500 » ou une liste « 800,900,1000 » de valeurs du tableau. |
| `heights` | `hauteurs` | `range` |  |  | source `dimensions` (dépend de `product`) | Lignes à garder : une plage ou une liste. |
| `dividers` | `traits` | `list-of-values` |  |  |  | Trait de séparation épais APRÈS ces valeurs de dimension (« 1000,1500 » ; « w1000 » ne vise que la largeur, « h1500 » que la hauteur ; « auto » : tous les 500 mm). |
| `highlight` | `surligner` | `list-of-dimensions` |  |  |  | Met en valeur la case utilisée pour ces dimensions « largeurxhauteur » (« 1200x1500 » ; plusieurs séparées par « ; »). C'est la case que le tarif lit (la valeur supérieure). |
| `title` | `titre` | `text` |  |  |  | Légende ou titre (par défaut tiré du produit). |
| `unit` | `unite` | `list` |  | `"number"` | parmi `number`, `euros` | Écriture des montants dans les cases : `number` (nombre court) ou `euros`. |
| `empty` | `vide` | `text` |  | `""` |  | Texte d'une case non réalisable. |
| `legend` | `legende` | `boolean` |  | `false` |  | Ajoute sous le tableau la phrase qui explique la lecture des dimensions. |
| `zebra` | `zebre` | `boolean` |  | `false` |  | Zébrage léger des lignes. |
| `dense` | `dense` | `boolean` |  | `false` |  | Tableau serré (petits caractères, pour les grandes grilles). |
| `options` | `options` | `assignments` |  |  | source `assignments` (dépend de `product`) | Choix sous la forme « propriété=valeur,propriété=valeur » (« operation=radio,slat_color=grey »). |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (dépend de `product`, `property`); toute propriété du produit | N'importe quelle propriété du produit peut être donnée par son propre nom (« operation: "radio" »). |
| `price` | `price` | `choice` |  |  | parmi `base`, `total` | Ce qu’imprime une case : "base" (par défaut) le prix de base, "total" le total unitaire avec les choix par défaut. |

**Écrit**: Une `figure` avec un `table` ; chaque case de prix porte `data-amount`, `data-x`, `data-y` ; le tableau porte `data-product`, `data-input` (les choix fixés), `data-axis-x`, `data-axis-y` et `data-line`. Classes: `oqf-grid-figure`, `oqf-grid`, `oqf-grid--dense`, `oqf-grid__corner`, `oqf-grid__head`, `oqf-grid__row`, `oqf-grid__cell`, `oqf-grid__cell--empty`, `oqf-grid__cell--hl`, `oqf-grid__sep-r`, `oqf-grid__sep-b`, `oqf-grid__legend`, `oqf-price`. (genre: `block`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `product`, `choice`.

**Exemples**

Une tranche de la grille, une case en valeur, des traits épais après la largeur 1200 et la hauteur 1000. (Paquet: `examples/roller-shutter`)

```liquid
{% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500", highlight: "1200x1500", dividers: "w1200,h1000" %}
```

Sortie:

```html
<figure class="oqf-grid-figure" data-oqf="grid"><table class="oqf-grid" data-product="vr_alu37" data-input='{}' data-axis-x="width" data-axis-y="height"><caption>Volet roulant pour une fenêtre existante, lames de 37 mm</caption><thead><tr><th class="oqf-grid__corner">Hauteur × Largeur</th><th class="oqf-grid__head">800</th><th class="oqf-grid__head oqf-grid__sep-r">1 200</th><th class="oqf-grid__head">1 600</th></tr></thead><tbody><tr><th class="oqf-grid__row oqf-grid__sep-b">1 000</th><td class="oqf-price oqf-grid__cell oqf-grid__sep-b" data-amount="150.00" data-x="800" data-y="1000">150</td><td class="oqf-price oqf-grid__cell oqf-grid__sep-r oqf-grid__sep-b" data-amount="172.00" data-x="1200" data-y="1000">172</td><td class="oqf-price oqf-grid__cell oqf-grid__sep-b" data-amount="198.00" data-x="1600" data-y="1000">198</td></tr><tr><th class="oqf-grid__row">1 500</th><td class="oqf-price oqf-grid__cell" data-amount="171.00" data-x="800" data-y="1500">171</td><td class="oqf-price oqf-grid__cell oqf-grid__cell--hl oqf-grid__sep-r" data-amount="199.00" data-x="1200" data-y="1500">199</td><td class="oqf-price oqf-grid__cell" data-amount="231.00" data-x="1600" data-y="1500">231</td></tr></tbody></table></figure>
```

#### `matrix` (filtre) <a id="fn-filter-matrix"></a>

Alias français: `matrice` · Droits: `tariff.read`, `price.compute`

Un tableau prêt à imprimer lu dans une ou plusieurs tables `grid` du paquet : groupes côte à côte, zones de couleur, lignes vides masquées, et une sélection de lignes et de colonnes (une sous-plage d'un axe). Il lit les tables et demande chaque prix au lecteur : il ne lit pas un prix écrit dans la table.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `spec` | `valeur` | `object` | oui |  |  | Un objet `{ "groups": [ { "product", "table", "fixed"?, "rows"?, "columns"?, "zones"? } ], "corner"? }` : `product` et `table` nomment la grille, `fixed` les choix qui restent fixés, `rows` et `columns` une plage (« 1000-1500 ») ou une liste de valeurs des axes, `zones` des couleurs de zones du tableau, `corner` le texte de la case d'angle. |

Position: 0: `spec`

**Écrit**: Un `table` ; chaque case de prix porte `data-amount`, `data-product`, `data-input`, `data-axes` et `data-line`. Classes: `oqf-grid`, `oqf-grid--matrix`, `oqf-grid__corner`, `oqf-grid__head`, `oqf-grid__row`, `oqf-grid__cell`, `oqf-grid__cell--empty`, `oqf-price`. (genre: `block`)

**Exemples**

Deux lignes et deux colonnes de la grille de base. (Paquet: `examples/roller-shutter`)

```liquid
{{ spec | matrix }}
```

Sortie:

```html
<table class="oqf-grid oqf-grid--matrix" data-oqf="matrix"><thead><tr><th class="oqf-grid__corner">Hauteur × Largeur</th><th class="oqf-grid__head">800</th><th class="oqf-grid__head">1 200</th></tr></thead><tbody><tr><th class="oqf-grid__row">1 000</th><td class="oqf-price oqf-grid__cell" data-amount="150.00" data-product="vr_alu37" data-input='{"height":1000,"width":800}' data-axes="height,width" data-line="base">150</td><td class="oqf-price oqf-grid__cell" data-amount="172.00" data-product="vr_alu37" data-input='{"height":1000,"width":1200}' data-axes="height,width" data-line="base">172</td></tr><tr><th class="oqf-grid__row">1 500</th><td class="oqf-price oqf-grid__cell" data-amount="171.00" data-product="vr_alu37" data-input='{"height":1500,"width":800}' data-axes="height,width" data-line="base">171</td><td class="oqf-price oqf-grid__cell" data-amount="199.00" data-product="vr_alu37" data-input='{"height":1500,"width":1200}' data-axes="height,width" data-line="base">199</td></tr></tbody></table>
```

#### `cell` (filtre) <a id="fn-filter-cell"></a>

Alias français: `cellule` · Droits: aucun

La valeur d'une cellule d'une table `rows` du paquet (pages de données écrites à la main) : `{ table, key, column, package? }`. Elle écrit ce que la table contient ; ce n'est pas un prix.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `spec` | `valeur` | `object` | oui |  |  | Un objet `{ table, key, column }` : la table, la valeur de sa colonne clé, la colonne. |

Position: 0: `spec`

**Écrit**: La valeur de la cellule. (genre: `text`)

**Exemples**

Le pourcentage de plus-value d'un coloris. (Paquet: `examples/roller-shutter`)

```liquid
{{ spec | cell }}
```

Sortie:

```html
8
```

#### `price_text` (filtre) <a id="fn-filter-price_text"></a>

Alias français: `texte_prix` · Droits: aucun

Écrit une cellule d'une table `rows` comme une plus-value : « + 8 % », « + 257,00 € », « - 80,00 € ». Membres : `table`, `key`, `column`, `format` (`euro`, `pct`, `euro_lm`), `plus` (écrire le signe), `unit`, `suffix`.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `spec` | `valeur` | `object` | oui |  |  | Un objet `{ table, key, column, format, plus, unit, suffix }`. |

Position: 0: `spec`

**Écrit**: Le texte. (genre: `text`)

**Exemples**

Un pourcentage avec son signe. (Paquet: `examples/roller-shutter`)

```liquid
{{ spec | price_text }}
```

Sortie:

```html
+ 8 %
```

### A.5.7 Images

#### `img` (filtre) <a id="fn-filter-img"></a>

Alias français: `img` · Droits: aucun

L'adresse d'une image du paquet : un nom de fichier (un chemin du paquet, puis les images du modèle) ou des mots à chercher dans l'index des médias. L'image est copiée à côté de la sortie ; l'adresse est relative. Quand rien ne correspond, l'adresse d'un pictogramme « image absente » visible, compté dans le bilan.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` | oui |  |  | Un nom de fichier, ou des mots à chercher. |

Position: 0: `value`

**Écrit**: Une adresse relative. (genre: `text`)

**Exemples**

Un fichier du paquet. (Paquet: `examples/showcase`)

```liquid
{{ "media/window.svg" | img }}
```

Sortie:

```html
images/window.svg
```

#### `image` (balise) <a id="fn-tag-image"></a>

Alias français: `image` · Droits: aucun

Pose une image dans une `figure` : un fichier, ou une recherche dans l'index des médias par catégorie, gamme, produit, mots ou code. Quand rien ne correspond, un repli visible.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `file` | `fichier` | `text` |  |  |  | Un nom ou un chemin (première valeur). |
| `product` | `produit` | `product` |  |  | source `products` | Un produit du tarif dont on cherche la photo. |
| `category` | `categorie` | `text` |  |  |  | Catégorie de l'index des médias (photo-produit, picto, schéma-coté, nuancier-couleur…). |
| `range` | `gamme` | `text` |  |  |  | Gamme de l'index des médias. |
| `words` | `mots` | `text` |  |  |  | Mots cherchés. |
| `width` | `largeur` | `text` |  |  |  | Largeur : un nombre est en millimètres, sinon une longueur CSS. |
| `height` | `hauteur` | `text` |  |  |  | Hauteur, même règle. |
| `caption` | `legende` | `text` |  |  |  | Légende. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |

Position: 0: `file`

**Écrit**: Une `figure` avec un `img`. Classes: `oqf-image`, `oqf-image--missing`. (genre: `block`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `file`.

**Exemples**

Une image légendée, large de 40 mm. (Paquet: `examples/showcase`)

```liquid
{% image "media/window.svg", width: 40, caption: "A window" %}
```

Sortie:

```html
<figure class="oqf-image" style="width:40mm"><img src="images/window.svg" alt="A window"><figcaption>A window</figcaption></figure>
```

### A.5.8 Petites marques et notes

#### `banner` (balise) <a id="fn-tag-banner"></a>

Alias français: `bandeau` · Droits: aucun

Un bandeau plein pour un titre ou une note.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `text` | `texte` | `text` |  |  |  | Le texte (première valeur). |
| `color` | `couleur` | `text` |  |  |  | turquoise, pink (rose), grey (gris), yellow (jaune), blue (bleu), green (vert), red (rouge), ou la couleur d'une gamme (`color.<nom>` du thème). |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | Classe(s) CSS ajoutée(s) à l'élément, pour le style du modèle (« house big »). |

Position: 0: `text`

**Écrit**: Un `div`. Classes: `oqf-banner`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `text`.

**Exemples**

Un bandeau turquoise. (Paquet: `examples/roller-shutter`)

```liquid
{% banner "NOTE", color: "turquoise" %}
```

Sortie:

```html
<div class="oqf-banner oqf-banner--turquoise">NOTE</div>
```

#### `legend` (balise) <a id="fn-tag-legend"></a>

Alias français: `legende` · Droits: aucun

La légende des cases grisées et teintées des grilles.

**Paramètres**

Cette fonction n'a aucun paramètre.

**Écrit**: Un `div`. Classes: `oqf-legend-cells`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: aucun.

**Exemples**

La légende. (Paquet: `examples/roller-shutter`)

```liquid
{% legend %}
```

Sortie:

```html
<div class="oqf-legend-cells"><span class="oqf-legend-cells__item"><i class="oqf-legend-cells__sample oqf-grid__cell--empty"></i> Non réalisable</span><span class="oqf-legend-cells__item"><i class="oqf-legend-cells__sample oqf-grid__cell--hl"></i> Case lue pour les dimensions données</span></div>
```

#### `dot` (balise) <a id="fn-tag-dot"></a>

Alias français: `pastille` · Droits: aucun

Un rond de couleur dans le texte (pink, yellow, blue, turquoise, green, red, grey).

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` |  |  |  | La couleur. |

Position: 0: `value`

**Écrit**: Un `span`. Classes: `oqf-dot`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `value`.

**Exemples**

Un rond rose. (Paquet: `examples/roller-shutter`)

```liquid
{% dot "pink" %}
```

Sortie:

```html
<span class="oqf-dot oqf-dot--pink"></span>
```

#### `new` (balise) <a id="fn-tag-new"></a>

Alias français: `nouveau` · Droits: aucun

La mention « Nouveau », dans le texte.

**Paramètres**

Cette fonction n'a aucun paramètre.

**Écrit**: Un `span`. Classes: `oqf-new`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: aucun.

**Exemples**

La mention. (Paquet: `examples/roller-shutter`)

```liquid
{% new %}
```

Sortie:

```html
<span class="oqf-new">Nouveau</span>
```

#### `noteref` (balise) <a id="fn-tag-noteref"></a>

Alias français: `renvoi` · Droits: aucun

Un renvoi de note « (1) ».

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` |  |  |  | Le numéro. |

Position: 0: `value`

**Écrit**: Un `sup`. Classes: `oqf-noteref`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `value`.

**Exemples**

La note 1. (Paquet: `examples/roller-shutter`)

```liquid
{% noteref 1 %}
```

Sortie:

```html
<sup class="oqf-noteref">(1)</sup>
```

#### `star` (balise) <a id="fn-tag-star"></a>

Alias français: `etoile` · Droits: aucun

Un à quatre astérisques, comme renvoi de note.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `integer` |  |  |  | Le nombre d'astérisques (1 à 4). |

Position: 0: `value`

**Écrit**: Un `sup`. Classes: `oqf-star`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `value`.

**Exemples**

Deux astérisques. (Paquet: `examples/roller-shutter`)

```liquid
{% star 2 %}
```

Sortie:

```html
<sup class="oqf-star">**</sup>
```

#### `arrow` (balise) <a id="fn-tag-arrow"></a>

Alias français: `fleche` · Droits: aucun

Une flèche dans le texte.

**Paramètres**

Cette fonction n'a aucun paramètre.

**Écrit**: Un `span`. Classes: `oqf-arrow`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: aucun.

**Exemples**

La flèche. (Paquet: `examples/roller-shutter`)

```liquid
{% arrow %}
```

Sortie:

```html
<span class="oqf-arrow">→</span>
```

#### `manual` (balise) <a id="fn-tag-manual"></a>

Alias français: `libre` · Droits: aucun

Un montant écrit à la main, DÉCLARÉ : le contrôle ne le rejoue pas et le liste dans son rapport. C'est la seule façon d'imprimer un nombre que le tarif ne calcule pas (partie 3 §7.4).

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` |  |  |  | Le texte (« 160 € H.T. »). |

Position: 0: `value`

**Écrit**: Un `span` avec `data-oqf="manual"`. Classes: `oqf-manual`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `value`.

**Exemples**

Un montant déclaré. (Paquet: `examples/roller-shutter`)

```liquid
{% manual "160 € excl. VAT" %}
```

Sortie:

```html
<span class="oqf-manual" data-oqf="manual">160 € excl. VAT</span>
```

### A.5.9 Fonctions de document (QR code, champs PDF)

#### `qrcode` (balise) <a id="fn-tag-qrcode"></a>

Alias français: `qrcode` · Droits: aucun

Un QR code vectoriel en ligne (taille en mm, niveau de correction L, M, Q ou H). Il demande la bibliothèque de QR code déclarée dans `libs` du manifeste (partie 3 §12) ; aucun réseau.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `text` | `texte` | `text` | oui |  |  | Le contenu (première valeur). |
| `size` | `size` | `integer` |  | `30` |  | Côté en mm. |
| `ecc` | `ecc` | `list` |  | `"M"` | parmi `L`, `M`, `Q`, `H` | Niveau de correction d'erreur. |
| `label` | `label` | `text` |  |  |  | Texte alternatif. |

Position: 0: `text`

**Écrit**: Un `svg`. Classes: `oqf-qr`. (genre: `inline`)

**Syntaxe courte.** Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre: `text`.

**Exemples**

Un QR code de 20 mm. (Paquet: `examples/roller-shutter`)

```liquid
{% qrcode "https://example.org", size: 20 %}
```

La sortie contient:

- `<svg class="oqf-qr"`
- `width="20mm"`
- `height="20mm"`
- `role="img"`

#### `qrcode` (filtre) <a id="fn-filter-qrcode"></a>

Alias français: `qrcode` · Droits: aucun

Le QR code vectoriel d'un texte.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `text` | `texte` | `text` | oui |  |  | Le contenu. |
| `size` | `size` | `integer` |  | `30` |  | Côté en mm. |

Position: 0: `text`, 1: `size`

**Écrit**: Un `svg`, à écrire sans échappement. Classes: `oqf-qr`. (genre: `text`)

**Exemples**

Un QR code de 20 mm. (Paquet: `examples/roller-shutter`)

```liquid
{{ "https://example.org" | qrcode: 20 }}
```

La sortie contient:

- `<svg class="oqf-qr"`
- `width="20mm"`

#### `field` (balise) <a id="fn-tag-field"></a>

Alias français: `champ` · Droits: `forms.fill`

Un champ de formulaire : un `input` à l'écran, et une ancre que le post-traitement du PDF transforme en vrai champ (texte, zone, liste, case à cocher, radio), avec un calcul facultatif. Il demande le droit `forms.fill` (et `pdf.script` pour `calc`), partie 3 §11.3.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `name` | `name` | `text` | oui |  |  | Nom du champ (lettres, chiffres, `_`, `-`). |
| `type` | `type` | `list` |  | `"text"` | parmi `text`, `number`, `textarea`, `select`, `checkbox`, `radio` | Type. |
| `w` | `w` | `integer` |  | `40` |  | Largeur en mm. |
| `h` | `h` | `integer` |  | `7` |  | Hauteur en mm. |
| `size` | `size` | `number` |  |  |  | Taille de la police du texte en points ; elle l'emporte sur la taille donnée au post-traitement du PDF (`fontSize`). Sans elle, cette taille s'applique, et une ligne de texte fait 10 pt par défaut. |
| `value` | `value` | `text` |  |  |  | Valeur initiale. |
| `options` | `options` | `text` |  |  |  | Choix « a\|b\|c » (type `select`). |
| `group` | `group` | `text` |  |  |  | Groupe de boutons radio. |
| `readonly` | `readonly` | `boolean` |  |  |  | Lecture seule. |
| `calc` | `calc` | `text` |  |  |  | Calcul « qty1*120.5 » sur les noms d'autres champs : `+ - * /`, `round2`, `min`, `max`. |

**Écrit**: Un `span` avec l'`input` et l'ancre. Classes: `oqf-field`, `oqf-anchor`. (genre: `inline`)

**Exemples**

Un champ texte de 60 mm. (Paquet: `examples/roller-shutter`)

```liquid
{% field name: "client", type: "text", w: 60 %}
```

Sortie:

```html
<span class="oqf-field" data-oqf-field='{"name":"client","type":"text","readonly":false}' style="width:60mm;height:7mm"><input type="text" name="client" value=""><a class="oqf-anchor" href="oqf-field:client" tabindex="-1" aria-hidden="true"></a></span>
```

### A.5.10 Gabarits de bons (partie 4 : cases, cases à cocher, choix, lignes, légende des codes)

#### `slot` (balise) <a id="fn-tag-slot"></a>

Alias français: `zone` · Droits: `forms.fill`

La valeur d'une case du plan de remplissage, écrite comme un champ de formulaire dont la valeur initiale est celle du plan (partie 4 §8.2). Dans `rows`, elle lit la cellule de la ligne courante ; ailleurs, elle lit `common`, `totals` ou, pour un bon de disposition `sheet`, l'entrée courante. Le champ reste modifiable à la main sauf avec `readonly`. Une cellule à l'état `todo` donne un champ vide et surligné, avec sa consigne en `title` ; une cellule à l'état `empty` donne un champ vide. Elle demande le droit `forms.fill`.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `name` | `nom` | `text` | oui |  |  | La case du plan (une case déclarée dans `mapping.json` du bon). |
| `w` | `w` | `number` |  | `20` |  | Largeur en mm. |
| `h` | `h` | `number` |  | `7` |  | Hauteur en mm. |
| `type` | `type` | `list` |  |  | parmi `text`, `number`, `textarea` | Type du champ ; par défaut celui de la case. Une case de type `check` ou `choice` se dessine avec `tick` ou `pick`. |
| `readonly` | `readonly` | `boolean` |  | `false` |  | Lecture seule. Un champ est modifiable par défaut. |

Position: 0: `name`

**Écrit**: Un `span` comme celui de `field`, avec `data-slot` (la case) et `data-state` (`filled`, `empty` ou `todo`). Le nom du champ est dérivé : `<bon>__s<n>__r<m>__<case>` pour une entrée (`r1` pour une fiche), `<bon>__s<n>__c__<case>` pour `common` et `<bon>__s<n>__t__<case>` pour `totals`. Classes: `oqf-field`, `oqf-anchor`, `oqf-slot`, `oqf-slot--todo`. (genre: `inline`)

**Exemples**

Une case que le plan remplit avec un code. (Paquet: `examples/window`)

```liquid
{% slot "glass", w: 12 %}
```

Variables données au gabarit:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      },
      "mark": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "row": {
    "n": 1
  },
  "entry": {
    "units": [
      "1"
    ],
    "cells": {
      "glass": {
        "state": "filled",
        "value": "D1",
        "origin": {
          "kind": "table",
          "table": "glass_code",
          "key": {
            "glass": "dg_4_16_4"
          },
          "column": "code",
          "unit": "1"
        }
      }
    }
  }
}
```

La sortie contient:

- `oqf-slot`
- `data-slot="glass"`
- `data-state="filled"`
- `value="D1"`
- `href="oqf-field:window-reno__s1__r1__glass"`
- `width:12mm`

Une case que le plan laisse à compléter : vide, surlignée, avec sa consigne. (Paquet: `examples/window`)

```liquid
{% slot "glass" %}
```

Variables données au gabarit:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      },
      "mark": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "row": {
    "n": 1
  },
  "entry": {
    "units": [
      "1"
    ],
    "cells": {
      "glass": {
        "state": "todo",
        "value": null,
        "origin": {
          "kind": "table",
          "table": "glass_code",
          "key": {
            "glass": "dg_4_16_4"
          },
          "column": "code",
          "unit": "1"
        },
        "reason": "table-miss",
        "hint": "glass absent from the table glass_code"
      }
    }
  }
}
```

La sortie contient:

- `oqf-slot--todo`
- `data-state="todo"`
- `value=""`
- `title="glass absent from the table glass_code"`

#### `tick` (balise) <a id="fn-tag-tick"></a>

Alias français: `coche` · Droits: `forms.fill`

Une case à cocher pour une case du plan de type `check` : cochée quand la valeur du plan est `true`. L'état est dans le plan ; le gabarit n'écrit aucune condition (partie 4 §8.3). Une cellule à l'état `todo` donne une case décochée et surlignée. Elle demande le droit `forms.fill`.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `slot` | `zone` | `text` | oui |  |  | La case du plan, de type `check`. |
| `image` | `image` | `text` |  |  |  | Un pictogramme du paquet (`images/`) dessiné à côté de la case. |
| `label` | `libelle` | `text` |  |  |  | Un texte écrit à côté de la case. |
| `w` | `w` | `number` |  | `5` |  | Côté de la case en mm. |

Position: 0: `slot`

**Écrit**: Un `span` avec un champ case à cocher (l'ancre de `field`, type `checkbox`), initialement cochée comme le dit le plan, avec `data-slot` et `data-state` ; `oqf-tick--on` quand elle est cochée. Le nom du champ est dérivé comme pour `slot`. Classes: `oqf-field`, `oqf-anchor`, `oqf-tick`, `oqf-tick--on`. (genre: `inline`)

**Exemples**

Une case cochée par le plan, avec un libellé. (Paquet: `examples/entrance-door`)

```liquid
{% tick slot: "has_fanlight", label: "Fanlight" %}
```

Variables données au gabarit:

```json
{
  "form": {
    "form": "door-sheet",
    "layout": "sheet",
    "slots": {
      "has_fanlight": {
        "type": "check",
        "scope": "entry"
      },
      "hand": {
        "type": "choice",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "entry": {
    "units": [
      "5"
    ],
    "cells": {
      "has_fanlight": {
        "state": "filled",
        "value": true,
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "fanlight",
          "valueId": "yes",
          "test": "fanlight == 'yes'"
        }
      },
      "hand": {
        "state": "filled",
        "value": "left",
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "hand",
          "valueId": "left"
        }
      }
    }
  }
}
```

La sortie contient:

- `oqf-tick--on`
- `data-slot="has_fanlight"`
- `data-state="filled"`
- `type="checkbox"`
- `checked`
- `href="oqf-field:door-sheet__s1__r1__has_fanlight"`
- `Fanlight`

#### `pick` (balise) <a id="fn-tag-pick"></a>

Alias français: `choix` · Droits: `forms.fill`

Une case d'un groupe de choix (un bouton radio) pour une case du plan de type `choice` : cochée quand la valeur du plan est égale à `value`. Toutes les cases d'une même case du plan forment un groupe (partie 4 §8.4). Quand le plan n'a pas de valeur, ou que la cellule est à l'état `todo`, aucune case n'est cochée et le groupe est signalé. Elle demande le droit `forms.fill`.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `slot` | `zone` | `text` | oui |  |  | La case du plan, de type `choice`. |
| `value` | `valeur` | `text` | oui |  |  | La valeur que cette case représente. |
| `image` | `image` | `text` |  |  |  | Un pictogramme du paquet (`images/`) dessiné à côté de la case. |
| `label` | `libelle` | `text` |  |  |  | Un texte écrit à côté de la case. |
| `w` | `w` | `number` |  | `5` |  | Côté de la case en mm. |

Position: 0: `slot`

**Écrit**: Un `span` avec un champ radio (l'ancre de `field`, type `radio`, le groupe étant le nom dérivé de la case), `oqf-pick`, avec `data-slot`, `data-state` et `data-value` ; `checked` quand la valeur du plan est `value`. Classes: `oqf-field`, `oqf-anchor`, `oqf-pick`. (genre: `inline`)

**Exemples**

La case `left` d'un groupe, cochée parce que le plan dit `left`. (Paquet: `examples/entrance-door`)

```liquid
{% pick slot: "hand", value: "left", label: "Left" %}
```

Variables données au gabarit:

```json
{
  "form": {
    "form": "door-sheet",
    "layout": "sheet",
    "slots": {
      "has_fanlight": {
        "type": "check",
        "scope": "entry"
      },
      "hand": {
        "type": "choice",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "entry": {
    "units": [
      "5"
    ],
    "cells": {
      "has_fanlight": {
        "state": "filled",
        "value": true,
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "fanlight",
          "valueId": "yes",
          "test": "fanlight == 'yes'"
        }
      },
      "hand": {
        "state": "filled",
        "value": "left",
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "hand",
          "valueId": "left"
        }
      }
    }
  }
}
```

La sortie contient:

- `oqf-pick`
- `data-slot="hand"`
- `data-value="left"`
- `type="radio"`
- `checked`
- `Left`

La même case quand le plan laisse le choix à faire. (Paquet: `examples/entrance-door`)

```liquid
{% pick slot: "hand", value: "left" %}
```

Variables données au gabarit:

```json
{
  "form": {
    "form": "door-sheet",
    "layout": "sheet",
    "slots": {
      "has_fanlight": {
        "type": "check",
        "scope": "entry"
      },
      "hand": {
        "type": "choice",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "entry": {
    "units": [
      "5"
    ],
    "cells": {
      "has_fanlight": {
        "state": "filled",
        "value": true,
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "fanlight",
          "valueId": "yes",
          "test": "fanlight == 'yes'"
        }
      },
      "hand": {
        "state": "todo",
        "value": null,
        "reason": "source-todo",
        "hint": "hand to confirm",
        "origin": {
          "kind": "none"
        }
      }
    }
  }
}
```

La sortie contient:

- `oqf-pick`
- `data-slot="hand"`
- `data-state="todo"`
- `type="radio"`

#### `rows` (balise) <a id="fn-tag-rows"></a>

Alias français: `lignes` · Droits: aucun

La grille de lignes paginée (partie 4 §8.5). Une balise de bloc : elle répète son contenu pour chaque entrée de la feuille courante du plan, puis pour chaque ligne vide de la feuille (`sheet.blank`). Le nombre de lignes est celui du plan (`entries.perPage`) : un gabarit ne l'écrit jamais. Dans le bloc, `row.n` est le rang de la ligne dans la page à partir de 1, `row.blank` est vrai pour une ligne vide, `row.units` liste les unités de l'entrée et `row.class` vaut `oqf-row`, suivi de `oqf-row--blank` pour une ligne vide ; `entry` est l'entrée de la ligne (nul pour une ligne vide). Elle n'a de sens que pour un bon de disposition `table` : pour un bon de disposition `sheet`, elle donne l'erreur visible `rows-not-table`. Elle ne demande aucun droit.

**Paramètres**

Cette fonction n'a aucun paramètre.

**Écrit**: Le contenu du bloc, une fois par entrée et une fois par ligne vide ; la balise n'écrit aucun balisage propre. Classes: `oqf-rows`, `oqf-row`, `oqf-row--blank`. (genre: `block`)

**Exemples**

Une entrée et une ligne vide. (Paquet: `examples/window`)

```liquid
{% rows %}<tr class="{{ row.class }}"><td>{% slot "mark", w: 30 %}</td></tr>{% endrows %}
```

Variables données au gabarit:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      },
      "mark": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 1,
    "entries": [
      {
        "units": [
          "1"
        ],
        "cells": {
          "mark": {
            "state": "filled",
            "value": "Living room",
            "origin": {
              "kind": "item",
              "field": "mark",
              "units": [
                "1"
              ]
            }
          }
        }
      }
    ]
  }
}
```

La sortie contient:

- `<tr class="oqf-row">`
- `<tr class="oqf-row oqf-row--blank">`
- `value="Living room"`
- `href="oqf-field:window-reno__s1__r1__mark"`
- `href="oqf-field:window-reno__s1__r2__mark"`

#### `codes` (balise) <a id="fn-tag-codes"></a>

Alias français: `codes` · Droits: aucun

La légende des codes d'une table de `factory/tables/` (partie 4 §8.6) : une ligne par code, avec son libellé. Par défaut, seuls les codes que le plan écrit dans la page courante sont listés (`used`), dans l'ordre de la table. Elle lit une table du paquet, comme `cell` lit `data`, et n'écrit aucun montant : elle ne demande aucun droit. Une phrase fixe d'une table est un texte, non un montant.

**Paramètres**

| Paramètre | Alias français | Type | Obligatoire | Défaut | Valeurs | |
|---|---|---|---|---|---|---|
| `table` | `table` | `text` | oui |  |  | La table (son identifiant dans le manifeste du module). |
| `column` | `column` | `text` |  | `"code"` |  | La colonne des codes. |
| `label` | `label` | `text` |  | `"label"` |  | La colonne des libellés. |
| `used` | `utilises` | `boolean` |  | `true` |  | Ne lister que les codes qui figurent dans la page (ou dans le bon avec `scope: "form"`). |
| `scope` | `scope` | `list` |  | `"page"` | parmi `page`, `form` | L'étendue où chercher les codes utilisés : la page courante ou tout le bon. |

Position: 0: `table`

**Écrit**: Un `div` `oqf-codes` avec un `div` `oqf-codes__item` par code, qui porte le code et son libellé. Classes: `oqf-codes`, `oqf-codes__item`. (genre: `block`)

**Exemples**

La légende des codes de vitrage écrits dans la page. (Paquet: `examples/window`)

```liquid
{% codes "glass_code" %}
```

Variables données au gabarit:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0,
    "entries": [
      {
        "units": [
          "1"
        ],
        "cells": {
          "glass": {
            "state": "filled",
            "value": "D1",
            "origin": {
              "kind": "table",
              "table": "glass_code",
              "key": {
                "glass": "dg_4_16_4"
              },
              "column": "code",
              "unit": "1"
            }
          }
        }
      }
    ]
  }
}
```

La sortie contient:

- `class="oqf-codes"`
- `oqf-codes__item`
- `D1`
