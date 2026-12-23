# OpenQuote Format en une lecture : le résumé pour un modèle d'IA

> Guide, non normatif. English: [ai-brief.md](ai-brief.md). Le texte normatif est [la spécification](../spec/0.4/en/oqf-0.4.md) ; en cas de différence entre ce résumé et la spécification, la spécification l'emporte.

Ce document est donné à un modèle qui doit **écrire un tarif juste du premier coup**. Tout document écrit dit `"oqf": "0.3"` (la 0.4, version courante, n'ajoute rien à un tarif : marqué 0.3, il est lu aussi bien par les programmes de la 0.3 que de la 0.4). Il est court exprès. Chaque exemple JSON qu'il contient est vérifié par le lecteur de référence (`node guides/tools/check-ai-brief.mjs`) : on peut les copier.

Cinq règles avant tout :

1. **La preuve décide.** Ce que tu écris n'est accepté que si `oqf validate` l'accepte et si les cas de conformité donnent les prix attendus (section 6).
2. **N'invente jamais un nombre.** Un prix, une limite, un pas viennent d'une source. Marque-les avec `"x-source"`. Ce que tu ne sais pas, tu l'omets et tu le signales.
3. **Un nombre est un nombre JSON** (`71.67`), jamais un texte (`"71.67"`). Les montants des cellules de grille et des cas sont des chaînes décimales (`"155.00"`).
4. **Un nom dans une expression** est en ASCII minuscule : lettres, chiffres, `_`. Il doit se résoudre. Rien ne vaut zéro en silence.
5. **Copie les formes ci-dessous.** N'invente pas de membres : un membre inconnu est une erreur.

## 1. Ce qu'est un tarif, et la forme d'un paquet

Un tarif décrit des **produits configurables et leurs prix** : ce qu'on peut choisir, ce qui est refusé, ce que ça coûte. Il ne décrit pas les écrans. Tout programme qui le lit calcule le même prix au centime.

- Un **produit** a des **propriétés** (ce que l'utilisateur choisit ou saisit), des **règles** (messages), des **lignes** (le prix) et, éventuellement, des **composants** (d'autres produits placés dedans).
- Une propriété est un `choice` (liste de valeurs), un `number` (dimension), un `boolean` (oui/non) ou un `text`.
- Une **ligne** est un montant avec un **code de remise**. Le prix d'un produit est la somme de ses lignes, plus les totaux de ses composants.
- Une **table** est une grille de prix (`grid`, une à huit axes) ou une table de données (`rows`).
- Un **bloc** est un lot de définitions partagé par plusieurs produits (`use`).
- Une **expression** est une petite formule dans une chaîne (`"width > 2000"`). Elle décide de la visibilité, des valeurs permises, des défauts, des prix, des règles.
- Les **gammes** (`ranges`) sont un arbre de navigation (gamme > catégorie > produits). Elles ne changent jamais un prix.
- L'évaluation est une fonction pure : tarif + saisie (les choix de l'utilisateur) = résultat (valeurs, messages, lignes, total). Arithmétique décimale, pas de surprise d'arrondi.
- Un **cas de conformité** est une saisie plus le résultat attendu par le fournisseur. Les cas accompagnent le tarif et le prouvent.

Un tarif est un **paquet** : un dossier (ou une archive ZIP `.oqf`).

```
my-tariff/
  manifest.json          obligatoire : version du format, id et version du tarif, SHA-256 des autres fichiers
  tariff.json            obligatoire : le document du tarif
  conformance/*.json     les cas de conformité
  translations/*.json    facultatif : catalogues de traduction, déclarés par tariff.translations (3.22)
  media/**               facultatif : images et documents
  print/**, factory/**   modules facultatifs : impression (Partie 3), bons de commande fournisseur (Partie 4)
```

<!-- check: manifest -->
```json
{
  "oqf": "0.3",
  "tariff": { "id": "demo_shutters", "version": "1" },
  "files": [
    { "path": "conformance/cases.json", "sha256": "0000000000000000000000000000000000000000000000000000000000000000" }
  ]
}
```

Ne calcule jamais les empreintes toi-même : `node ../agent-kit/tools/make_manifest.mjs my-tariff` (dépôt `agent-kit`) écrit `manifest.json`, avec l'`id` et la `version` de `tariff.json`. (`make-manifest.js` du lecteur écrit un manifeste 0.1.) Ce qui calcule dans une version publiée (`tariff.json` et ses fichiers inclus) n'est jamais modifié : le corriger est une nouvelle version. `print/`, `factory/`, les médias et les catalogues de traduction peuvent changer sans nouvelle version. Pour un premier essai, `oqf validate tariff.json` accepte un document seul, sans manifeste.

Un paquet est refusé quand :

- un fichier n'est pas listé dans `manifest.json` (les fichiers ajoutés par le système, comme les noms qui commencent par `.`, sont ignorés) : n'y garde ni note ni sauvegarde ;
- il contient un lien symbolique, ou un ZIP a deux entrées de même chemin ;
- un chemin n'est pas relatif avec des `/`, ou contient `..` ;
- un objet JSON a deux membres de même nom.

## 2. Le squelette minimal complet

Ce tarif est valide. Chaque exemple de la section 3 s'y ajoute (ils lisent `width`, `height` et la ligne `base`). Pars de lui.

<!-- check: skeleton -->
```json
{
  "oqf": "0.3",
  "tariff": {
    "id": "demo_shutters", "version": "1", "label": "Demo shutters",
    "currency": "EUR", "defaultLanguage": "en", "defaultDiscountCode": "std"
  },
  "supplier": { "id": "demo", "name": "Demo Supplier" },
  "discountCodes": [ { "id": "std", "label": "Standard" }, { "id": "motor", "label": "Motors" } ],
  "ranges": [
    { "id": "shutters", "label": "Shutters",
      "ranges": [ { "id": "roller", "label": "Roller shutters", "products": ["shutter"] } ] }
  ],
  "products": {
    "shutter": {
      "label": "Roller shutter",
      "properties": [
        { "id": "width", "type": "number", "label": "Width", "unit": "MMT", "integer": true,
          "min": 600, "max": 3000, "default": 1200, "required": true },
        { "id": "height", "type": "number", "label": "Height", "unit": "MMT", "integer": true,
          "min": 600, "max": 2500, "default": 1500, "required": true }
      ],
      "lines": [
        { "id": "base", "kind": "base", "label": "Roller shutter",
          "price": { "grid": "base_price", "at": ["height", "width"] } }
      ]
    }
  },
  "tables": {
    "base_price": {
      "type": "grid",
      "axes": [ { "id": "height", "values": [1000, 1500, 2500] },
                { "id": "width", "values": [1000, 1500, 2000, 3000] } ],
      "values": [
        ["100.00", "120.00", "140.00", "180.00"],
        ["130.00", "155.00", "180.00", "230.00"],
        ["190.00", "225.00", "260.00", null]
      ]
    }
  }
}
```

Lecture : les membres obligatoires sont `oqf`, `tariff` (`id`, `version`, `currency`, `defaultLanguage`), `supplier` (`id`, `name`) et `products`. `currency` est le code ISO 4217 des montants de la source : prends-le dans la source, ne convertis jamais ; un résultat le porte. **Toute ligne finit avec un code de remise** : ici celui de `defaultDiscountCode`. Les défauts (1200 x 1500) tombent sur la cellule de la grille pour largeur 1500, hauteur 1500 : 155.00.

Le cas qui le prouve (le fichier de conformité est `{ "oqf": "0.3", "cases": [ ... ] }`) :

<!-- check: case -->
```json
{
  "id": "defaults",
  "description": "Nothing entered: the defaults give the 1200 x 1500 cell, which is the 1500 x 1500 cell of the grid.",
  "input": { "product": "shutter" },
  "expect": {
    "status": "ok", "unitTotal": "155.00",
    "lines": [ { "id": "base", "kind": "base", "amount": "155.00", "discountCode": "std" } ],
    "messages": []
  }
}
```

## 3. Chaque construction courante : un exemple et la règle à ne pas oublier

### 3.1 Gammes : gamme > catégorie > produits

<!-- check: tariff -->
```json
{
  "ranges": [
    { "id": "doors", "label": "Doors",
      "ranges": [ { "id": "garage", "label": "Garage doors", "products": ["garage_door"] } ] }
  ],
  "products": { "garage_door": { "label": "Garage door" } }
}
```

Une gamme est `{ id, label, description?, media?, display?, products?, ranges? }`, imbriquée aussi profondément qu'il faut : il n'y a pas de niveaux nommés, une « catégorie » est une gamme dans une gamme. Une gamme contient **soit** des produits **soit** des gammes, jamais les deux (une gamme avec `products` et `ranges` est invalide). `display` est une indication pour le programme qui montre la gamme (`list`, `images`, `grid`) ; elle ne change aucun calcul. Un id de produit dans `products` doit exister. Les ids de gamme sont uniques dans tout l'arbre. Un produit peut ne figurer dans aucune gamme (produit vendu seulement dans un autre).

### 3.2 Produit, bloc, constantes, valeurs calculées

<!-- check: tariff -->
```json
{
  "blocks": {
    "common": {
      "computed": [ { "id": "area", "expr": "width * height / 1000000", "label": "Area (m2)" } ],
      "rules": [
        { "id": "max_area", "when": "area > max_area", "effect": "forbid", "on": "width",
          "message": "Maximum area {max_area} m2 for this model." }
      ]
    }
  },
  "products": {
    "shutter": { "use": ["common"], "constants": { "max_area": 6, "colours": ["white", "grey"] } }
  }
}
```

Un bloc a les mêmes membres qu'un produit (sans `label`, `description`, `profile`, `orderCode`) ; il peut définir des `measures` et un `visual`. `use` liste les blocs, dans l'ordre. Les produits d'une gamme se distinguent par leurs `constants` : le bloc lit `max_area` et chaque produit donne sa valeur. Les constantes sont des nombres, des textes, des booléens, `null`, ou des listes de scalaires ; **une liste ne s'utilise qu'à droite de `in`**. Une valeur calculée est une expression nommée, sans état. Les noms des propriétés, des valeurs calculées, des constantes et des composants doivent être uniques ensemble dans un produit, une fois ses blocs fusionnés.

### 3.3 Propriété nombre (dimension)

<!-- check: property -->
```json
{ "id": "drop", "type": "number", "label": "Drop length", "unit": "MMT",
  "integer": true, "min": 0, "max": "height", "step": 50, "default": 0 }
```

`min` et `max` sont des nombres ou des expressions. `step` : la valeur moins `min` doit en être un multiple. `unit` est un code UN/ECE (`MMT` millimètre, `MTR` mètre, `MTK` mètre carré, `C62` pièce). Les longueurs sont en millimètres. Une valeur hors bornes est conservée telle que saisie et donne le message d'erreur `out-of-range` : rien n'est ramené aux bornes. Mets `required: true` sur une dimension dont le prix a besoin. Un `default` du bon type (ici un nombre JSON, jamais `"1200"`).

### 3.4 Propriété liste (`choice`) et ses valeurs

<!-- check: property -->
```json
{ "id": "operation", "type": "choice", "label": "Operation", "semantic": "operation",
  "required": true, "discountCode": "motor",
  "default": [ { "when": "width > 2000", "value": "radio" }, "strap" ],
  "values": [
    { "id": "strap", "label": "Strap", "code": "SA", "semantic": "operation.strap" },
    { "id": "radio", "label": "Radio motor", "code": "MR", "semantic": "operation.motor.radio",
      "data": { "torque": 20 }, "price": "129.00" }
  ] }
```

Une valeur a un `id` (unique dans la propriété, un texte quelconque), un `label`, éventuellement un `code` fournisseur, `semantic`, `data` (les clés `code` et `label` sont interdites), `price`, `media`. **La valeur d'une liste est toujours l'id d'une valeur, donc un texte.** `default` est un candidat ou un tableau ordonné de candidats : un scalaire (un id de valeur), `{ "value", "when" }`, `{ "expr", "when" }` ou `{ "first": true, "when" }` (première valeur permise). Le premier candidat qui s'applique gagne ; un candidat qui nomme une valeur inconnue ou non permise ne s'applique simplement pas, sans aucune erreur (section 5, pièges silencieux). Un prix sur une valeur donne une ligne quand cette valeur est choisie ; sa ligne porte l'id de la **propriété**. Les codes sémantiques viennent de `profiles/vocabulary.json` ; n'en utilise un que s'il convient, n'en invente jamais.

### 3.5 Une valeur permise seulement sous condition (`allowedWhen`)

<!-- check: property -->
```json
{ "id": "operation", "type": "choice", "label": "Operation", "default": { "first": true }, "discountCode": "motor",
  "values": [
    { "id": "strap", "label": "Strap", "allowedWhen": "width <= 2000" },
    { "id": "radio", "label": "Radio motor", "price": "129.00" }
  ] }
```

`allowedWhen` est une expression (défaut `true`). Une valeur non permise n'est pas proposée ; si l'utilisateur l'avait choisie, le résultat la signale dans `rejected` et le défaut s'applique. `allowedWhen` retire une valeur ; pour refuser un couple d'options sans rien retirer, utilise une combinaison (3.16).

### 3.6 Oui/non, texte

<!-- check: product -->
```json
{
  "properties": [
    { "id": "insect_screen", "type": "boolean", "label": "Insect screen", "price": "45.00" },
    { "id": "mark", "type": "text", "label": "Customer mark", "maxLength": 30 }
  ]
}
```

Un booléen vaut `false` sans saisie. Un booléen avec un `price` donne une ligne quand il vaut `true`. Un texte a `maxLength` (255 par défaut).

### 3.7 Sous-option : une propriété qui n'existe que si une autre est choisie (`visibleWhen`)

<!-- check: product -->
```json
{
  "properties": [
    { "id": "operation", "type": "choice", "label": "Operation", "default": "strap", "discountCode": "motor",
      "values": [ { "id": "strap", "label": "Strap" }, { "id": "radio", "label": "Radio motor", "price": "129.00" } ] },
    { "id": "remote", "type": "choice", "label": "Remote", "discountCode": "motor",
      "visibleWhen": "operation == 'radio'", "default": "one",
      "values": [ { "id": "one", "label": "1 channel" }, { "id": "five", "label": "5 channels", "price": "39.00" } ] }
  ]
}
```

Une propriété non visible vaut `null`, ne produit ni ligne ni message ; une saisie pour elle est gardée en silence. **Déclare une propriété après celles qu'elle lit** (ici `remote` après `operation`) : le valideur avertit sinon.

### 3.8 Groupes

<!-- check: product -->
```json
{
  "groups": [ { "id": "extras", "label": "Extras" } ],
  "properties": [ { "id": "alarm", "type": "boolean", "label": "Alarm contact", "group": "extras", "price": "30.00" } ]
}
```

Un groupe ne sert qu'à la présentation. Déclare-le dans `groups`, puis nomme-le dans `group`.

### 3.9 Une liste tirée d'une table de données (`valuesFrom`, `rows`)

<!-- check: tariff -->
```json
{
  "tables": {
    "colors": {
      "type": "rows",
      "columns": [ { "id": "ref", "type": "text" }, { "id": "name", "type": "text" }, { "id": "surcharge", "type": "number" } ],
      "key": "ref",
      "rows": [ ["white", "White", 0], ["grey", "Grey", 12], ["oak", "Golden oak", 20.5] ]
    }
  },
  "products": {
    "shutter": {
      "properties": [
        { "id": "colour", "type": "choice", "label": "Colour", "default": { "first": true },
          "valuesFrom": { "table": "colors", "id": "ref", "label": "name", "code": "ref",
                          "where": "row.ref != 'oak' or width <= 2000", "price": "row.surcharge" } }
      ],
      "computed": [ { "id": "colour_surcharge", "expr": "lookup(colors, colour, surcharge)" } ]
    }
  }
}
```

Une table `rows` demande `columns` (`id`, `type` : `text`, `number` ou `boolean`), `key` (unique, jamais nulle) et `rows` (chaque ligne aussi longue que `columns`, chaque cellule du type de sa colonne). `valuesFrom` donne une valeur par ligne, dans l'ordre de la table ; dans `where` et `price`, `row.<colonne>` lit la ligne. Une liste a `values` **ou** `valuesFrom`, jamais les deux, jamais aucun. `lookup(table, key, column)` lit une cellule : table et colonne sont des noms nus.

### 3.10 Prix : fixe, grille

Un **prix fixe** est une expression en chaîne (ou un nombre) sur une ligne, une propriété ou une valeur. Écris l'argent en chaîne décimale : `"129.00"`.

<!-- check: line -->
```json
{ "id": "delivery", "kind": "fee", "label": "Delivery", "price": "35.00" }
```

Une ligne **grille** : `{ "grid": table, "at": [une expression par axe, dans l'ordre des axes] }`. Sur chaque axe, `lookup` vaut `ceil` (défaut : la valeur d'axe immédiatement supérieure, le « palier supérieur » usuel), `floor` ou `exact`. Hors de la grille, ou sur une cellule `null`, le montant est indisponible : l'élément reçoit le message d'erreur `price-unavailable` (pas d'extrapolation). Une grille dont le premier axe est un axe **texte** dépend aussi d'un choix :

<!-- check: tariff -->
```json
{
  "tables": {
    "price_by_operation": {
      "type": "grid",
      "axes": [ { "id": "operation", "type": "text", "values": ["strap", "radio"] },
                { "id": "height", "values": [1000, 2500] },
                { "id": "width", "values": [1000, 3000] } ],
      "values": [ [ ["100.00", "180.00"], ["190.00", "260.00"] ],
                  [ ["210.00", "290.00"], ["300.00", null] ] ]
    }
  },
  "products": {
    "shutter": {
      "properties": [
        { "id": "operation", "type": "choice", "label": "Operation", "default": "strap",
          "values": [ { "id": "strap", "label": "Strap" }, { "id": "radio", "label": "Radio" } ] }
      ],
      "lines": [ { "id": "extra", "kind": "fee", "label": "Operation set",
                   "price": { "grid": "price_by_operation", "at": ["operation", "height", "width"] } } ]
    }
  }
}
```

Les valeurs d'axe sont des nombres JSON strictement croissants (axe texte : textes distincts, lookup `exact`). `values` est imbriqué d'un niveau par axe et ses tailles égalent celles des axes. Une cellule est une chaîne décimale, un nombre, ou `null` (non fabriqué). Le `kind` d'une ligne est `base` (en premier), `fee` (défaut) ou `eco` (une contribution écologique, qui demande un `scheme`, voir 3.20) ; la ligne d'une propriété a le kind `option`.

### 3.11 Au mètre carré, au mètre (`rate`)

<!-- check: property -->
```json
{ "id": "screen_mesh", "type": "boolean", "label": "Mesh screen",
  "price": { "rate": 38.00, "quantity": "width * height / 1000000", "unit": "MTK",
             "quantityStep": 0.5, "minQuantity": 1 } }
```

Montant = `rate` x quantité, la quantité étant arrondie **au supérieur** à un multiple de `quantityStep`, puis relevée à `minQuantity`. Au mètre : `"quantity": "width / 1000"`. `unit` sert à l'affichage. Un `quantityStep` nul ou négatif, ou un opérande `null`, rend le montant indisponible.

### 3.12 Pourcentage (`percent` + `of`), minimum (`minAmount`), réduction

<!-- check: product -->
```json
{
  "lines": [
    { "id": "paint", "kind": "fee", "label": "Special paint", "price": { "percent": 8, "of": "base", "minAmount": 20 } },
    { "id": "promo", "kind": "fee", "label": "Launch reduction", "price": "-10.00" }
  ]
}
```

`of` vaut `"base"` (toutes les lignes de kind `base`), `"previous"` (toutes les lignes avant celle-ci), `"lower"` (les lignes propres d'un `level` inférieur) ou une liste d'ids de lignes antérieures (`["base", "paint"]`). Une ligne `base` ne peut pas être un pourcentage de `base` ; une ligne listée doit venir avant. Chaque montant est arrondi avant d'être sommé ou utilisé. `minAmount` relève un montant plus bas. Une réduction est un montant négatif, jamais un code de remise. Le pourcentage d'une valeur dans `valuesFrom` ou `values` fonctionne de la même façon (`"price": { "percent": 8, "of": "base" }`).

### 3.13 Sur demande, et le message quand un prix manque

<!-- check: product -->
```json
{
  "properties": [
    { "id": "finish", "type": "choice", "label": "Finish", "default": "standard",
      "values": [ { "id": "standard", "label": "Standard" },
                  { "id": "special", "label": "Special colour", "price": { "onRequest": true } } ] }
  ],
  "lines": [
    { "id": "frame", "kind": "fee", "label": "Frame",
      "price": { "grid": "base_price", "at": ["height", "width"], "unavailable": "Dimensions not available" } }
  ]
}
```

`{ "onRequest": true }` est seul dans son objet : pas de montant, le statut devient `on-request`, les totaux valent `null`. N'écris jamais un montant inventé pour « sur demande ». `unavailable` personnalise le texte du message `price-unavailable` ; il se place sur une forme de prix objet (`{ "amount": e, "unavailable": ... }` pour une expression simple).

### 3.14 Net, code de remise, stade commande, ligne revendeur

<!-- check: product -->
```json
{
  "properties": [
    { "id": "drain_side", "type": "choice", "label": "Drain side", "stage": "order", "required": true,
      "values": [ { "id": "left", "label": "Left" }, { "id": "right", "label": "Right" } ] },
    { "id": "pallet", "type": "boolean", "label": "Reinforced pallet", "stage": "order",
      "lineVisibility": "dealer", "price": "25.00" }
  ],
  "lines": [
    { "id": "transport", "kind": "fee", "label": "Transport", "price": "40.00", "net": true, "discountCode": "std" }
  ]
}
```

Le code de remise d'une ligne est le premier défini parmi : la ligne (ou la valeur), la propriété, le produit, `tariff.defaultDiscountCode` ; il doit être l'un des `discountCodes`. Une ligne **net** n'est pas touchée par les remises du revendeur. Une propriété de stade `order` ne sert qu'à fabriquer et n'est exigée que si la saisie dit `"stage": "order"`. Les dépendances vont dans un seul sens : **une définition de stade `quote` ne lit jamais une propriété de stade `order`** (erreur sinon) ; une propriété de stade `order` qui produit une ligne doit être `lineVisibility: "dealer"`.

### 3.15 Composant : un produit dans un produit

<!-- check: tariff -->
```json
{
  "products": {
    "mesh_panel": {
      "label": "Mesh panel",
      "properties": [
        { "id": "width", "type": "number", "label": "Width", "unit": "MMT", "min": 300, "max": 3000, "default": 1000, "required": true },
        { "id": "height", "type": "number", "label": "Height", "unit": "MMT", "min": 300, "max": 2500, "default": 1000, "required": true }
      ],
      "lines": [ { "id": "base", "kind": "base", "label": "Mesh panel",
                   "price": { "rate": 40, "quantity": "width * height / 1000000", "unit": "MTK" } } ]
    },
    "shutter": {
      "properties": [ { "id": "with_mesh", "type": "boolean", "label": "With mesh panel" } ],
      "components": [
        { "id": "panel", "label": "Mesh panel", "accepts": ["mesh_panel"], "presentWhen": "with_mesh",
          "bind": { "width": { "expr": "width", "locked": true },
                    "height": { "expr": "height - 100", "locked": true } } }
      ]
    }
  }
}
```

Utilise un composant quand la chose a ses propres options ou limites, ou se vend aussi seule ; un simple accessoire est une option (une propriété avec un prix). `accepts` liste des ids de produits (au moins un, sans cycle). Qui décide des instances : **sans `presentWhen`, l'utilisateur place** entre `min` (0 par défaut) et `max` (1 par défaut) instances (**`"max": null` signifie pas de maximum** ; un `min` supérieur au `max` non écrit, comme `"min": 2` seul, est une erreur : écris `"max": null` ou un nombre) ; **avec `presentWhen`, le tarif décide** : une instance quand l'expression est vraie, et alors `min` vaut 0 ou est absent et `max` vaut 1 ou est absent. `bind` donne des valeurs aux propriétés de l'enfant, **calculées chez le parent** : `locked: true` interdit à l'utilisateur de la changer ; sans cela, la valeur est le premier défaut de l'enfant, que l'utilisateur peut remplacer. L'enfant lit son parent avec `parent.<nom>`. Le total d'un élément inclut ses instances. **Un article, pas deux produits :** quand la source chiffre séparément deux choses fabriquées et livrées ensemble comme un seul article (une fenêtre et son volet roulant intégré, une pergola et ses stores latéraux), écris UN produit avec un composant, `bind` pour les dimensions, et `"assembly": "integrated"` (intégré au parent) ou `"supplied"` (livré avec lui, posé sur place) ; si la source ne dit pas lequel, laisse `assembly` de côté et pose la question. `assembly` ne change aucun prix ; les programmes montrent les instances sous leur parent, jamais comme des articles à part.

**Plusieurs places identiques** (les quatre côtés) : `"positions": ["left", "right"]` produit `panel_left`, `panel_right` (ids `<id>_<position>`, et le nom `position` dans `bind`). `count(panel)`, `present(panel)` et les agrégats `sum_of(panel, width)`, `count_of`, `any_of`, `all_of`, `min_of`, `max_of` acceptent l'id de base ; `panel_left.width` lit une seule place.

<!-- check: tariff -->
```json
{
  "products": {
    "mesh_panel": {
      "label": "Mesh panel",
      "properties": [ { "id": "width", "type": "number", "label": "Width", "min": 300, "max": 3000, "default": 1000, "required": true } ],
      "lines": [ { "id": "base", "kind": "base", "label": "Mesh panel", "price": "60.00" } ]
    },
    "shutter": {
      "components": [
        { "id": "panel", "label": "Side panel", "accepts": ["mesh_panel"], "positions": ["left", "right"],
          "bind": { "width": { "expr": "if position == 'left' then 800 else 1000" } } }
      ],
      "lines": [
        { "id": "panel_fitting", "kind": "fee", "label": "Panel fitting", "when": "count(panel) > 0", "price": "15.00 * count(panel)" }
      ],
      "rules": [
        { "id": "panels_wide", "effect": "warn", "when": "sum_of(panel, width) > 1500",
          "message": "The panels together are {panel_left.width} + {panel_right.width} mm wide." }
      ]
    }
  }
}
```

**Les définitions de propriétés d'un parent** (`visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required`, et `presentWhen`, `visibleWhen`, `bind` d'un composant) **ne doivent pas lire les enfants** (`panel_left.width`, agrégats) ; elles peuvent utiliser `count` et `present`. **Les règles, les lignes et l'`orderCode` du parent le peuvent.** Une limite du parent qui dépend d'un enfant s'écrit comme une règle.

### 3.16 Règles : `forbid`, `warn`, `info`, `request`, et combinaisons

<!-- check: product -->
```json
{
  "properties": [
    { "id": "operation", "type": "choice", "label": "Operation", "default": "strap", "discountCode": "motor",
      "values": [ { "id": "strap", "label": "Strap" }, { "id": "solar", "label": "Solar motor", "price": "349.00" } ] },
    { "id": "slat", "type": "choice", "label": "Slat", "default": "pvc",
      "values": [ { "id": "pvc", "label": "PVC" }, { "id": "alu", "label": "Aluminium" } ] }
  ],
  "rules": [
    { "id": "too_wide", "effect": "forbid", "when": "width > 2800", "on": "width",
      "message": "Width {width} mm is not made." },
    { "id": "strap_heavy", "effect": "warn", "when": "operation == 'strap' and width * height > 4000000", "on": "operation",
      "showOnQuote": true, "message": "Above 4 m2 a motor is advised." },
    { "id": "lead_time", "effect": "info", "when": "slat == 'alu'", "message": "Aluminium slats: 3 weeks." },
    { "id": "ask_us", "effect": "request", "when": "height > 2400", "on": "height",
      "message": "Above 2.4 m high: consult the supplier." },
    { "id": "solar_pvc", "effect": "forbid", "on": "slat",
      "combination": { "of": ["slat", "operation"], "forbidden": [ ["pvc", "solar"] ] },
      "message": "The solar motor is not mounted with PVC slats." }
  ]
}
```

Effets : `forbid` (erreur : ne peut pas être commandé, statut `blocked`), `warn`, `info`, `request` (consulter le fournisseur, statut `on-request`). Une règle a `id`, `effect`, `message` et **soit** `when` **soit** `combination`. `on` nomme la propriété, le composant ou la ligne concernés. Une `combination` a `of` (deux propriétés distinctes ou plus) et **soit** `forbidden` **soit** `allowed` : des n-uplets d'un scalaire par propriété, dans l'ordre, `null` voulant dire « n'importe quelle valeur » ; le message n'apparaît que si chaque propriété de `of` a une valeur. Une combinaison ne retire jamais une valeur d'une liste : c'est le rôle d'`allowedWhen`.

### 3.17 Messages, code de commande, libellés simple/technique, médias

<!-- check: product -->
```json
{
  "label": { "en": { "simple": "Shutter for an existing window", "technical": "Renovation roller shutter" } },
  "orderCode": "SH-{width}x{height}",
  "properties": [
    { "id": "box", "type": "choice", "label": { "en": { "simple": "Where the shutter rolls up", "technical": "Box" } },
      "default": "small",
      "values": [
        { "id": "small", "label": { "en": "Small box" }, "media": [ { "path": "media/box-small.jpg", "role": "photo" } ] },
        { "id": "large", "label": "Large box", "code": "BX2" }
      ] }
  ]
}
```

Un **libellé** est un texte, ou un objet indexé par étiquette de langue dont les valeurs sont un texte ou `{ "simple", "technical" }` (technical = le vocabulaire du métier, simple = celui du client final). Un message peut contenir des marques `{width}`, `{operation.code}`, `{box.label}` : **chaque marque doit se résoudre** (un nom inconnu est une erreur), et un texte sans argument typé n'a pas d'échappement pour `{` ; la section 3.22 donne les formes ICU (`plural`, `select`, `number`), les langues, les pays et les catalogues. Mets les langues dans `tariff.languages` quand il y en a plusieurs. `orderCode` est un libellé de message. Un chemin `media` est relatif au paquet (`media/x.jpg`, sans `..`, sans `/` initial) ; `role` vaut `photo`, `icon`, `drawing` ou `document`. Les médias ne changent jamais un prix.

### 3.18 `x-source`, `x-assumption`, `x-note`

<!-- check: product -->
```json
{
  "x-sources": { "max_area": "price list p. 4, 'maximum 6 m2'" },
  "constants": { "max_area": 6 },
  "properties": [
    { "id": "grille", "type": "boolean", "label": "Ventilation grille", "price": { "rate": 12.5, "quantity": "width / 1000", "unit": "MTR" },
      "x-source": "price list p. 7, table 3",
      "x-assumption": "the paper says 'per m' without saying which length: the width was taken",
      "x-note": "the paper also says 'while stocks last', which the format cannot say" }
  ]
}
```

Tout objet à liste de membres fixe accepte des membres commençant par `x-` : un lecteur les ignore, ils ne changent jamais un résultat. `x-source` dit d'où vient un nombre (fichier, page, tableau) ; `x-assumption` marque une lecture que tu as dû deviner (et tu la signales aussi comme question) ; `x-note` garde une remarque que le format ne sait pas dire. Une constante est une valeur nue et ne peut porter de membre : utilise `x-sources` sur le produit ou le bloc. Les noms choisis par l'auteur (`constants`, `data`, `bind`...) ne sont pas des espaces d'extension.

### 3.19 Cas de conformité

<!-- check: case -->
```json
{
  "id": "wide-high",
  "description": "1800 x 2200: the ceiling of the grid is 2000 x 2500, so 260.00.",
  "input": { "product": "shutter", "values": { "width": 1800, "height": 2200 } },
  "expect": { "status": "ok", "unitTotal": "260.00",
              "lines": [ { "id": "base", "amount": "260.00", "discountCode": "std" } ], "messages": [] }
}
```

`input` : `product` (obligatoire), `stage` (`quote` ou `order`), `quantity`, `language`, `values` (seulement ce que l'utilisateur a choisi), `components` (`{ "panel": [ { "product": "mesh_panel", "values": { } } ] }`). Dans `expect`, ce qui est absent n'est pas vérifié ; ce qui est présent est comparé **sans aucune tolérance**. `lines` sont exactement les lignes propres, dans l'ordre (montants en chaînes décimales avec les décimales du pas d'arrondi : `"260.00"`, pas `"260"`) ; `messages` sont exactement ceux-là, dans n'importe quel ordre ; `properties` peut vérifier `value`, `visible`, `origin`, `allowed` ; `components` se comparent récursivement. **Les valeurs attendues viennent d'un exemple chiffré du fournisseur, jamais de ton propre calcul ni de `oqf eval`** : un cas que tu as calculé ne prouve rien.

### 3.20 Mesures, contribution écologique par éco-organisme, descriptions, visuel

<!-- check: product -->
```json
{
  "description": { "default": "Renovation roller shutter.", "simple": "A shutter that fits on your existing window.", "factory": false },
  "measures": { "weight": { "unit": "KGM", "label": "Weight", "value": "width * height / 1000000 * 4.5 + 3" } },
  "lines": [
    { "id": "eco_pmcb", "kind": "eco", "scheme": "FR-REP-PMCB", "taxCategory": "standard", "label": "Eco-contribution",
      "price": { "rate": "0.02", "quantity": "measure.weight", "unit": "KGM" } }
  ],
  "visual": { "type": "roller-shutter/external", "supplier": "acme", "width": "width", "height": "height" }
}
```

- Une **mesure** est une grandeur calculée qui n'est pas un prix (poids, surface, volume) : `{ unit, value }`, l'unité étant un code UN/ECE (`KGM`, `MTK`) ; un identifiant de mesure a la même unité partout dans le tarif. On écrit la valeur de l'article lui-même ; le format ajoute les totaux de ses composants. On la lit avec `measure.weight` dans les lignes, les règles et les messages (pas dans une définition de propriété, un membre de composant ou une autre mesure ; `measure` est un mot réservé).
- Une **contribution écologique** est une ligne de kind `eco` avec un `scheme` (majuscules, chiffres, traits d'union : `FR-DEEE`). Elle n'est **ni dans `unitTotal` ni dans `total`**, elle est toujours nette (aucune remise du revendeur), elle ne fait jamais partie d'une base de pourcentage, et le résultat la liste par éco-organisme dans `eco`. Écris une ligne `eco` par éco-organisme et par règle ; les montants viennent de règles, de tables et de mesures, jamais de l'extérieur du tarif. Les conditions du revendeur répercutent une ligne eco exactement au même montant (ni remise ni coefficient).
- Tout montant est hors taxes (jamais de TVA comprise, éco-contributions comprises) ; `taxCategory` (`standard`, `reduced`, `exempt`) sur une ligne quelconque est seulement recopiée dans le résultat ; le tarif n'énonce aucun taux de taxe.
- Une **description** est un texte, ou des variantes `{ "default", "simple", "detailed", "factory", "supplier" }` (une variante est un texte, `false` pour « aucune, exprès », ou `null` pour « utiliser `default` ») ; un objet sans `default` est un texte indexé par langue. Elle n'est jamais dans un résultat.
- Dans `visual`, `type` est un chemin `famille/genre/variante` d'éléments en minuscules, un texte littéral (pas une expression) ; `supplier` et `model` aussi. Tout autre membre est un paramètre libre, et une chaîne est une expression. Les membres recommandés de chaque type (`window/...`, `roller-shutter/...`, `pergola/...`, `door/entrance`...) sont dans `profiles/<profil>.md`, section « Descripteur visuel » : reprendre ces noms, avec les couleurs en `{ "ral": "7016" }` ou `{ "hex": "#383e42" }`. Un composant a son propre `visual` (il PEUT porter `mount`).

### 3.21 Performances et certifications

<!-- check: product -->
```json
{
  "properties": [
    { "id": "glass", "type": "choice", "label": "Glazing", "default": "double",
      "values": [ { "id": "double", "label": "Double" }, { "id": "triple", "label": "Triple", "price": "60.00" } ] }
  ],
  "performances": {
    "uw":       { "label": "Uw", "unitText": "W/(m²·K)", "standard": "EN ISO 10077-1", "value": "if glass == 'triple' then 0.9 else 1.4" },
    "acoustic": { "label": "Rw+Ctr", "unit": "2N", "value": "if width > 2000 then 30 else 33" },
    "aev":      { "label": "Air, water, wind", "standard": "EN 12207, EN 12208, EN 12210", "value": "'A*4 E*7B V*A2'" }
  },
  "certifications": [
    { "id": "ce", "scheme": "CE", "label": "CE marking", "reference": "EN 14351-1" },
    { "id": "nf", "scheme": "NF", "when": "width <= 2000" }
  ],
  "rules": [
    { "id": "uw_high", "when": "performance.uw > 1.3", "effect": "warn", "on": "glass", "message": "Uw {performance.uw} is above 1.3." }
  ]
}
```

<!-- check: case -->
```json
{
  "id": "performances-defaults",
  "description": "Double glazing: Uw 1.4 (above 1.3, so the rule warns), 33 dB, the class text; CE and NF apply (the width 1200 is at most 2000). The performances change no price: the 155.00 of the skeleton.",
  "input": { "product": "shutter" },
  "expect": {
    "status": "ok", "unitTotal": "155.00",
    "performances": [ { "id": "uw", "value": 1.4, "unitText": "W/(m²·K)" }, { "id": "acoustic", "value": 33, "unit": "2N" }, { "id": "aev", "value": "A*4 E*7B V*A2" } ],
    "certifications": [ { "id": "ce", "scheme": "CE", "reference": "EN 14351-1" }, { "id": "nf", "scheme": "NF" } ],
    "messages": [ { "code": "rule", "rule": "uw_high", "severity": "warning", "on": "glass" } ]
  }
}
```

- Une **performance** est une caractéristique annoncée de l'article configuré (un coefficient thermique, un facteur solaire, un affaiblissement acoustique en dB, un classement tel que `A*4 E*7B V*A2` ou `RC2`, une charge) : `{ value, unit?, unitText?, standard? }`. C'est un membre à part, **jamais une option, une ligne ni un texte libre**. La `value` est une expression qui donne un nombre, un texte (écrit entre apostrophes : `"'RC2'"`) ou `null` ; elle peut dépendre d'un choix ou d'une table selon la taille. `unit` est un code UN/ECE quand il en existe un (`2N` pour le décibel) ; sinon écrire l'unité dans `unitText` (`W/(m²·K)`), et ne jamais inventer de code. Un identifiant de performance a la même unité partout dans le tarif. Les règles, les lignes, les messages (`{performance.uw}`) et le code commande la lisent avec `performance.uw` ; une propriété, un membre de composant ou une mesure, non. Rien n'est additionné : chaque exemplaire de composant rapporte les siennes.
- Une **certification** est une marque ou un certificat : `{ id, scheme, label?, reference?, level?, validTo?, media?, url?, when? }`, `scheme` en lettres majuscules, chiffres et traits d'union (`CE`, `NF`, `ACOTHERM`, `ISO-9001`, `QUALICOAT`). Sur un produit ou un bloc elle s'applique quand son `when` est vrai (absent : toujours) ; sur le `supplier` et sur une gamme elle est statique (pas de `when`). Un logo est une entrée `media` de rôle `icon`.
- **N'écrire une valeur ou une marque que si la source l'annonce.** Ne jamais déduire un Uw du vitrage, un classement de la famille de produits, ni une marque de la réputation du fournisseur. Une performance que la source donne pour certaines configurations seulement est une table ou un `match` ; les autres restent `null`. Les performances et les certifications ne changent aucun prix ni aucun total.

Un schéma de certification en minuscules est refusé :

<!-- check: product error="capital letters" -->
```json
{ "certifications": [ { "id": "ce", "scheme": "ce" } ] }
```

### 3.22 Langues, pays, traductions, marchés

Trois sortes de codes, chacune écrite d'une seule manière (partie 1 §2.7). **Les minuscules désignent une langue, les majuscules un pays, les deux reliés par un trait d'union une langue telle qu'employée dans un pays.**

| Code | Désigne | Norme | Casse | Exemples |
|---|---|---|---|---|
| langue | une langue | ISO 639-1 (deux lettres) | minuscules | `fr`, `nl`, `de` |
| pays | un pays (un **marché**) | ISO 3166-1 alpha-2 | MAJUSCULES | `BE`, `FR`, `CH`, `GB` |
| balise de locale | une langue telle qu'employée dans un pays | `<langue>-<PAYS>` (écriture facultative `Hant`) | `fr-BE`, `zh-Hant-TW` | `fr-BE`, `nl-BE`, `de-CH`, `fr-CA` |

Refusés : `fr_BE` (blanc souligné), `FR-be` et `Fr` (mauvaise casse), `BEL` et `056` (alpha-3, numérique), `EU` (pas un pays), `UK` (le Royaume-Uni est `GB`), `419` (une région), `xx` (non attribué). Un texte a pour clé une langue ou une balise de locale, **jamais un pays seul** ; un marché est un code de pays seul (`BE`), jamais une langue. La langue et le marché sont indépendants : `nl-BE` avec le marché `BE`, ou `fr-BE` avec le marché `BE` (mêmes règles, autres mots).

**Une seule langue : rien de plus à faire.** Fixer `tariff.defaultLanguage` (`"fr"` ou `"fr-BE"`) et écrire chaque texte comme une chaîne simple. Ni `languages`, ni clés d'objet, ni catalogues ne sont nécessaires. Une chaîne simple est toujours dans la langue par défaut.

<!-- check: tariff -->
```json
{ "tariff": { "defaultLanguage": "fr" },
  "products": { "shutter": { "label": "Volet roulant",
    "rules": [ { "id": "wide", "effect": "info", "when": "width > 2000", "message": "Largeur {width} mm : prévoir un moteur." } ] } } }
```

**Plusieurs langues.** Les lister dans `tariff.languages` (la langue par défaut comprise), et donner les autres textes en ligne, en objet à clés de balises, ou dans des catalogues. Une recherche pour `fr-CH` essaie `fr-CH`, puis `fr`, puis la langue par défaut ; chaque langue autre que celle par défaut a besoin d'au moins un texte.

<!-- check: tariff -->
```json
{ "tariff": { "defaultLanguage": "fr", "languages": ["fr", "fr-BE", "nl-BE"] },
  "products": { "shutter": { "label": { "fr": "Volet roulant", "fr-BE": "Volet", "nl-BE": "Rolluik" } } } }
```

**Les catalogues** gardent les autres langues hors de `tariff.json` : un fichier `translations/<balise>.json` par locale, déclaré dans `tariff.translations`, avec des clés du document faites d'identifiants (jamais d'indices) : `products.shutter.label`, `products.shutter.properties.box.values.small.label`, `blocks.<bloc>.…`, `products.shutter.rules.wide.message`, `.description`, `.description.simple`. Une entrée de catalogue l'emporte sur le texte en ligne de la même balise ; un catalogue `fr-BE` ne contient que ce qui diffère de `fr`. Un catalogue peut aussi exister pour la langue par défaut (longues descriptions). Les textes que le papier donne dans une autre langue, ou pour un autre pays, vont dans un catalogue ; ne jamais inventer une traduction, et marquer une traduction automatique `"review": "machine"`.

<!-- check: tariff -->
```json
{ "tariff": { "defaultLanguage": "en", "languages": ["en", "nl-BE"], "translations": { "nl-BE": "translations/nl-BE.json" } } }
```

```json
{ "oqf": "0.3", "language": "nl-BE", "review": "machine",
  "messages": { "products.shutter.label": "Rolluik", "products.shutter.rules.wide.message": "Breedte {width} mm" } }
```

**Les messages à arguments** (messages de règle, `orderCode`) peuvent être de l'ICU MessageFormat : `{n, plural, =0 {none} one {# shutter} other {# shutters}}`, `{c, select, red {…} other {…}}`, `{w, number}`. `other` est obligatoire ; les règles de pluriel sont celles de la langue du texte (en français 0 est `one`). Un texte sans argument typé garde la lecture simple de `{width}`.

<!-- check: rule -->
```json
{ "id": "count", "effect": "info", "when": "true", "message": "{width, plural, one {# mm} other {# mm wide}}" }
```

**Les marchés** (pays). `tariff.markets` liste les pays où le tarif se vend ; l'entrée a un `market` ; dans les expressions `market` vaut `'BE'` ou `null`. Une éco-contribution ou une option qui n'existe que dans un pays : `when: "market == 'FR'"` ou, sans expression, `markets` sur une gamme, un produit, un composant, une valeur ou une ligne : `{ "only": ["FR"] }` ou `{ "except": ["BE"] }`, avec `mode` `hide` (invisible), `block` (visible, non commandable, par défaut) ou `warn` (commandable avec un avertissement), et un `message` facultatif. Un papier qui dit « non disponible en Belgique » s'écrit `"markets": { "except": ["BE"] }` : demander à l'utilisateur quel mode quand ce n'est pas clair.

<!-- check: tariff -->
```json
{ "tariff": { "markets": ["FR", "BE"], "defaultMarket": "FR" },
  "products": { "shutter": {
    "properties": [ { "id": "finish_x", "type": "choice", "default": "plain",
      "values": [ { "id": "plain" }, { "id": "marine", "markets": { "except": ["BE"], "mode": "hide" } } ] } ],
    "lines": [ { "id": "eco_fr", "kind": "eco", "scheme": "FR-REP-PMCB", "when": "market == 'FR'", "price": "0.50" } ] } } }
```

Exemples faux et leurs vrais messages :

<!-- check: tariff error="use a hyphen, not an underscore" -->
```json
{ "tariff": { "defaultLanguage": "fr_BE" } }
```

<!-- check: tariff error="not a country" -->
```json
{ "tariff": { "markets": ["FR", "EU"] } }
```

<!-- check: product error="exactly one of 'only' and 'except'" -->
```json
{ "lines": [ { "id": "fee", "kind": "fee", "price": "1", "markets": { "only": ["FR"], "except": ["BE"] } } ] }
```

Les messages sont `'fr_BE': use a hyphen, not an underscore`, `'EU': not a country …` et `'markets' has exactly one of 'only' and 'except'`. Un message à pluriel sans branche `other` :

<!-- check: rule error="needs an 'other' branch" -->
```json
{ "id": "bad", "effect": "info", "when": "true", "message": "{width, plural, one {# mm}}" }
```

### 3.23 Frais sur tout le devis ou toute la commande : `basketLines` et `basketRules`

Des frais dus **une fois par commande**, des frais par paliers selon le nombre de pièces de la commande, un port gratuit au-dessus d'un montant, une remise au-dessus d'une surface totale : aucun produit ne peut les porter, parce qu'ils lisent **tous les éléments**. Ce sont les `basketLines` (chiffrées comme des lignes, jamais multipliées par une quantité) et les `basketRules`, à la racine du tarif. Elles ne lisent que `market` et les agrégats sur le nom `items` ; le second argument d'un agrégat est lu dans la portée de chaque élément (ses propriétés, `quantity`, `measure.x`, plus `item.product` et `item.total`). Un élément dont le produit n'a pas ce nom lit `null`, qui ne compte jamais. **N'ajoute pas pour cela une saisie manuelle comme `order_value` à un produit.**

<!-- check: tariff -->
```json
{
  "basketLines": [
    { "id": "set_up_fee", "label": "Set-up (once per order)", "net": true,
      "price": { "grid": "set_up", "at": ["sum_of(items, if width > 2000 then quantity else 0)"] } },
    { "id": "carriage", "label": "Carriage (free from 1500.00)",
      "when": "count(items) > 0 and sum_of(items, item.total) < 1500", "price": "45.00" },
    { "id": "spare_only", "label": "Spare-parts order",
      "when": "count(items) > 0 and all_of(items, item.product == 'spare')", "price": "160.00" }
  ],
  "basketRules": [
    { "id": "minimum", "effect": "forbid", "on": "carriage",
      "when": "count(items) > 0 and sum_of(items, item.total) < 50", "message": "The minimum order amount is 50.00." }
  ],
  "tables": { "set_up": { "type": "grid", "axes": [ { "id": "pieces", "values": [0, 1, 2, 3], "lookup": "floor" } ],
                          "values": ["0.00", "220.00", "110.00", "0.00"] } },
  "products": { "spare": { "label": "Spare part", "lines": [ { "id": "base", "kind": "base", "price": "35.00" } ] } }
}
```

Des paliers selon un nombre sont une `grid` avec un axe `floor` dont la première valeur est 0 (la cellule de « aucune ») : ci-dessus, 220.00 pour 1 pièce, 110.00 pour 2, rien à partir de 3. Les pièces s'écrivent `sum_of(items, if e then quantity else 0)`, les éléments `count_of(items, e)`. Calcule avec `oqf basket <tariff> <basket.json>` et teste avec un cas dont l'`input` est `{ "items": [ { "product": "shutter", "values": { } } ] }` et dont l'`expect` a `status`, `itemsTotal`, `total`, `lines`, `messages`, `items`. Les montants sont des montants catalogue, avant les conditions du revendeur : un seuil sur un montant d'achat net est hors de la version 0.3.

<!-- check: tariff error="unknown name 'width'" -->
```json
{ "basketLines": [ { "id": "wide", "when": "width > 1000", "price": "5.00" } ] }
```

`basketLines[0].when: width: unknown name 'width' (a basket reads 'market' and the aggregates over 'items', section 9.9)`. Écris `any_of(items, width > 1000)`.

### 3.24 Accords particuliers des fournisseurs : des avantages sur le prix d'achat

Une promotion sur une gamme, une remise sur une couleur, un prix net négocié pour un revendeur, un port offert dans un pays, un code tapé sur un salon : ce ne sont **pas** des membres du tarif et **pas** des conditions du revendeur. Ils vont dans un document à part, un **accord particulier**, qui agit sur le **prix d'achat** seulement, dans la même passe que les conditions du revendeur (un seul arrondi). Ne changez jamais un prix de catalogue du tarif pour cela. Un accord a un en-tête (`agreement`, `supplier`, `tariff`, et au besoin `for` et `activation`) et des `advantages` ; un avantage a une `target` (quelles lignes), un `effect` (exactement un parmi `discount`, `netPrice`, `waive`, `amountOff`, `message`), et au besoin une `period`, un `when`, un `combine` (`stack`, `best` avec un `group`, `exclusive`) et une `visibility` (`dealer` par défaut : non montré au client).

<!-- check: agreement -->
```json
{
  "oqf": "0.3",
  "agreement": { "id": "spring-2026", "version": "1", "validFrom": "2026-03-01", "validTo": "2026-05-31" },
  "supplier": "demo",
  "tariff": { "id": "demo_shutters" },
  "advantages": [
    { "id": "spring-5", "label": "Spring: 5 % on roller shutters",
      "target": { "range": "roller" }, "effect": { "discount": [5] },
      "combine": { "mode": "best", "group": "season" } },
    { "id": "april-10", "period": { "from": "2026-04-01", "to": "2026-04-30" },
      "target": { "range": "roller" }, "effect": { "discount": [10] },
      "combine": { "mode": "best", "group": "season" } }
  ]
}
```

Le lecteur reçoit l'accord, la date à laquelle la commande est lancée chez le fournisseur (jamais l'horloge) et les conditions du revendeur. Ici, le 10 avril, les deux avantages sont dans le même groupe `best` : seul le meilleur s'applique, l'autre est refusé avec la raison `best-of:season`. Les remises des conditions passent d'abord, puis celles de l'accord, et le résultat est arrondi une seule fois : 155,00 x 0,9 x 0,9 = 125,55.

<!-- check: agreement-run -->
```json
{
  "input": { "product": "shutter" },
  "conditions": { "oqf": "0.3", "supplier": "demo", "codes": { "*": { "discounts": ["10"], "coefficient": "2" } } },
  "agreements": ["spring-2026"],
  "context": { "date": "2026-04-10" },
  "expect": { "lines": { "base": ["125.55", "251.10"] }, "purchaseTotal": "125.55", "saleTotal": "251.10" }
}
```

Ne mélangez pas les effets, et ne nommez que ce que le tarif contient :

<!-- check: agreement error="exactly one of" -->
```json
{
  "oqf": "0.3",
  "agreement": { "id": "wrong", "version": "1" },
  "supplier": "demo", "tariff": { "id": "demo_shutters" },
  "advantages": [ { "id": "a", "target": { "range": "roller" }, "effect": { "discount": [5], "waive": true } } ]
}
```

<!-- check: agreement error="unknown product 'shutters'" -->
```json
{
  "oqf": "0.3",
  "agreement": { "id": "wrong", "version": "1" },
  "supplier": "demo", "tariff": { "id": "demo_shutters" },
  "advantages": [ { "id": "a", "target": { "product": "shutters" }, "effect": { "discount": [5] } } ]
}
```

Un code tapé par le revendeur s'écrit dans l'accord sous forme d'empreinte, jamais en clair : `"activation": { "mode": "code", "codeSha256": "<64 chiffres hexadécimaux>" }`, le SHA-256 du texte `<identifiant de l'accord>:<CODE>` en majuscules (`printf '%s' 'spring-2026:SPRING26' | shasum -a 256`). Un prix net (`"netPrice"`) est un montant ou `{ "grid": "<table de l'accord>", "at": ["width", "height"] }` et se marque de préférence `"combine": { "mode": "exclusive" }`. La remise d'un accord est supérieure à 0 et au plus 100 ; sa `currency`, facultative, est celle du tarif. Dans les conditions du revendeur, chaque remise va de 0 à 100 et un `coefficient` est supérieur à 0. Une ligne nette (`net: true`) n'accepte qu'un avantage qui la nomme (`target.line`). Vérifiez avec `oqf agreement <accord.json> <tarif.json>` et appliquez avec `oqf price <tarif.json> <entrée.json> --conditions <fichier> --agreement <fichier> --date AAAA-MM-JJ`.

## 4. Les expressions en une page

Un petit langage total : ni boucle, ni affectation, ni horloge. Utilisé dans tout membre qui accepte une expression (`visibleWhen`, `allowedWhen`, `when`, `required`, `min`, `max`, `default`, `price`, `computed`, règles...). Un `true`, `false` ou nombre JSON est un littéral ; **une chaîne est une expression**. Un littéral texte dans une expression s'écrit entre apostrophes : `'radio'`.

**Noms.** Un nom est fait de lettres ASCII minuscules, de chiffres et de `_` (`^[a-z][a-z0-9_]*`). Il se résout, dans cet ordre, en une propriété (sa valeur courante), une valeur calculée, une constante, ou `quantity`. `parent.x` lit le parent, `c.x` la première instance du composant `c`, `p.k` l'entrée `data` `k` de la valeur choisie de la liste `p` (`p.code`, `p.label` aussi), `row.col` la ligne courante (dans `valuesFrom` seulement). Mots réservés, jamais utilisables comme noms : `true false null if then else match in and or not parent row quantity position index`. Un nom qui ne se résout en rien est une erreur de validation.

**Opérateurs**, du moins prioritaire au plus prioritaire : `or`, `and`, `not`, comparaisons (`== != < <= > >=`, et `in`), `+ -`, `* /`, `-` unaire. Utilise `==` (jamais `=`), `and`/`or`/`not` (jamais `&&`, `||`, `!`). La division est arrondie au plus proche (demi vers le haut) à 12 décimales. Un calcul sur un `null` ou sur un texte donne `null` ; `==` entre types différents vaut `false` ; `and`/`or` ignorent un `null` quand l'autre côté décide.

**Exemples :**

<!-- check: expr -->
```
width * height / 1000000
if width > 2000 then 129 else 0
match height { 1000 => 5; 1500, 2000 => 7; else => 9 }
width in [1000, 1500, 2000]
width in 1000 .. 2000
width >= 1000 and not (height > 2000)
max(width, height)
min(width, 2000) + abs(height - 1500)
round(width * 0.0375, 0.05)
ceil(width / 500)
if_null(grid(base_price, height, width), 0)
is_null(width) or width == 0
concat('SH-', text(width), 'x', text(height))
format(width / 1000, 2)
number('12.5') + len('abc')
```

- `if c then a else b` : le `else` est **obligatoire** ; une condition `null` prend le `else`. `match x { 'a', 'b' => 1; else => 0 }` : seulement des littéraux dans les branches, `else` en dernier.
- `a in [x, y]` (liste ou constante liste), `a in lo .. hi` (bornes incluses).
- Nombres : `min`, `max` (un argument ou plus), `abs`, `round(x, step, mode)` (mode `'half-up'`, `'half-even'`, `'up'`, `'down'`), `floor`, `ceil`.
- Textes : `len`, `concat` (les nombres sont convertis, les autres types donnent `null`), `contains`, `starts_with`, `ends_with`, `substring(t, start, length)`, `upper`, `lower`, `replace`. Types : `text(x)`, `number(x)`, `format(x, decimals)`, `is_null`, `is_number`, `is_text`, `if_null(x, y)`.
- Tables (nom de table nu, sans guillemets) : `grid(table, a, b, ...)` un argument par axe ; `lookup(table, key, column)` ; `has(table, key)`.
- Composants : `count(c)`, `present(c)`, `sum_of(c, e)`, `min_of`, `max_of`, `count_of`, `any_of`, `all_of` ; dans `e`, les noms se résolvent dans chaque instance.

**Pièges.** Aucune conversion implicite : `'1200'` est un texte, `1200 == '1200'` vaut `false`, et `width > '1000'` vaut `null`. Une liste de choix est un texte : compare-la à `'radio'`, jamais à un nombre ; `text(n)` transforme un nombre en id de valeur. Les commentaires n'existent pas. Une majuscule ou un accent dans un nom est une erreur de syntaxe. Une constante écrite `"71.67"` est un texte et tout calcul avec elle donne `null`.

## 5. Les 20 erreurs les plus fréquentes, et comment les éviter

Les messages ci-dessous sont les vrais messages d'`oqf validate`, en anglais (le chemin qui précède chaque message, comme `products.shutter.properties[2].id:`, est omis). Chaque exemple faux s'ajoute au squelette.

**1. Un id qui n'est pas un identifiant.** Les ids suivent `^[a-z][a-z0-9_]{0,63}$` : minuscules, ni espace, ni accent, ni tiret.

<!-- check: property error="is not an identifier" -->
```json
{ "id": "Colour", "type": "boolean" }
```

`property id 'Colour' is not an identifier (lower-case letter first, then lower-case letters, digits, underscore; at most 64 characters)`. Écris `colour`. (Les ids de tarif, de fournisseur, de gamme, de code de remise et de cas sont des *clés* : elles peuvent contenir des majuscules, `.` et `-`, mais ne servent jamais dans les expressions.)

**2. Un mot réservé comme id.**

<!-- check: property error="is a reserved word" -->
```json
{ "id": "index", "type": "boolean" }
```

`property id 'index' is a reserved word`. Réservés : `true false null if then else match in and or not parent row quantity position index measure performance market item`. Écris `item_index`.

**3. Un nom qui ne se résout pas (faute de frappe, mauvaise propriété).**

<!-- check: line error="unknown name" -->
```json
{ "id": "extra", "price": "widht * 2" }
```

`widht: unknown name 'widht'`. Vérifie chaque nom contre les ids des propriétés, valeurs calculées et constantes du produit (blocs compris).

**4. Une majuscule ou un accent dans un nom.**

<!-- check: line error="unexpected character" -->
```json
{ "id": "extra", "price": "Width * 2" }
```

`expression: unexpected character 'W' (at position 0)`. Les noms sont en ASCII minuscule.

**5. `=`, `&&`, `||` ou guillemets doubles dans une expression.**

<!-- check: line error="unexpected character" -->
```json
{ "id": "extra", "when": "width = 1200", "price": "5" }
```

`expression: unexpected character '=' (at position 6)`. Écris `width == 1200`, `a and b`, `a or b`, `'text'`. Un `"` donne `unexpected character '"'`.

**6. `if` sans `else`.**

<!-- check: line error="expected else" -->
```json
{ "id": "extra", "price": "if width > 1000 then 5" }
```

`expression: expected else but found end of expression (at position 22)`. Écris `if width > 1000 then 5 else 0`.

**7. Un nombre écrit comme un texte.** Le tarif est valide, mais le valideur avertit et tout prix qui l'utilise est indisponible.

<!-- check: product warning="looks like a number" -->
```json
{ "constants": { "price_per_m2": "71.67" } }
```

`constant 'price_per_m2' is a text that looks like a number: a number is written as a JSON number (71.67, not "71.67"); a text gives null in arithmetic`. Le même avertissement existe pour une entrée `data`. Traite chaque avertissement comme une erreur à corriger. (L'argent des cellules de grille et des cas est une chaîne décimale exprès ; les constantes et les expressions utilisent des nombres JSON.)

**8. Un prix sur la propriété et sur ses valeurs.**

<!-- check: property error="has its own price and priced values" -->
```json
{ "id": "finish", "type": "choice", "price": "5.00", "values": [ { "id": "a", "price": "3.00" }, { "id": "b" } ] }
```

`property 'finish' has its own price and priced values (rule 7)`. Mets le prix sur les valeurs seulement, ou sur la propriété seulement.

**9. Une ligne qui peut n'avoir aucun code de remise.**

<!-- check: full error="no discount code" -->
```json
{
  "oqf": "0.3",
  "tariff": { "id": "t", "version": "1", "currency": "EUR", "defaultLanguage": "en" },
  "supplier": { "id": "s", "name": "S" },
  "discountCodes": [ { "id": "std", "label": "Standard" } ],
  "products": { "p": { "label": "P", "lines": [ { "id": "extra", "price": "5.00" } ] } }
}
```

`this line can have no discount code (none on the line, property, product or tariff.defaultDiscountCode) (rule 8)`. Mets `tariff.defaultDiscountCode` (absent ci-dessus), ou un `discountCode` sur le produit ou sur la ligne. Attention : le `discountCode` d'un **bloc** ne donne pas de code aux lignes écrites dans ce bloc.

**10. Un code de remise qui n'existe pas.**

<!-- check: line error="unknown discount code" -->
```json
{ "id": "extra", "price": "5.00", "discountCode": "nope" }
```

`unknown discount code 'nope'`. Déclare-le dans `discountCodes`.

**11. Une grille dont la forme n'est pas celle des axes.**

<!-- check: tariff error="entries but axis" -->
```json
{ "tables": { "base_price": { "type": "grid",
  "axes": [ { "id": "height", "values": [1000, 1500] }, { "id": "width", "values": [1000, 1500, 2000] } ],
  "values": [ ["1.00", "2.00", "3.00"], ["4.00", "5.00"] ] } } }
```

`tables.base_price.values[1]: 2 entries but axis 'width' has 3 value(s)`. Un niveau d'imbrication par axe ; chaque ligne aussi longue que le dernier axe. Les valeurs d'axe doivent aussi être strictement croissantes (`axis values must be strictly increasing`) et des nombres JSON (pas `"1000"`).

**12. Un mauvais nombre d'expressions dans `at`.**

<!-- check: line error="axis(es) but 'at' has" -->
```json
{ "id": "extra", "price": { "grid": "base_price", "at": ["height"] } }
```

`table 'base_price' has 2 axis(es) but 'at' has 1 element(s)`. Une expression par axe, dans l'ordre des axes. Même chose pour `grid(table, a, b)`.

**13. Un axe texte avec un lookup autre qu'`exact`.**

<!-- check: tariff error="always looked up with" -->
```json
{ "tables": { "by_operation": { "type": "grid",
  "axes": [ { "id": "operation", "type": "text", "values": ["strap", "radio"], "lookup": "ceil" } ],
  "values": ["1.00", "2.00"] } } }
```

`a text axis is always looked up with 'exact'`. Retire `lookup` sur un axe texte.

**14. Une liste sans valeurs.**

<!-- check: property error="exactly one of 'values' and 'valuesFrom'" -->
```json
{ "id": "finish", "type": "choice", "label": "Finish" }
```

`a choice has exactly one of 'values' and 'valuesFrom'`. Même famille : ids de valeur en double, `duplicate value id 'a'`.

**15. Une ligne qui porte l'id d'une propriété.** Une propriété avec un prix produit une ligne **portant l'id de la propriété** : une ligne de `lines` ne peut donc pas reprendre cet id.

<!-- check: line error="is also the id of a property" -->
```json
{ "id": "width", "price": "1.00" }
```

`line id 'width' is also the id of a property of 'shutter' (line ids differ from property ids)`. Renomme la ligne (`width_extra`). Ids de propriété en double : `property 'width' duplicates property at ...`.

**16. Une constante liste utilisée comme valeur.**

<!-- check: product error="usable only on the right of" -->
```json
{ "constants": { "colours": ["white", "grey"] }, "lines": [ { "id": "extra", "price": "colours" } ] }
```

`colours: a list constant is usable only on the right of 'in' (section 4.2)`. Écris `colour in colours`.

**17. Un n-uplet de combinaison de mauvaise taille ou de mauvais type.**

<!-- check: product error="a tuple has 2 scalars" -->
```json
{
  "properties": [ { "id": "slat", "type": "choice", "label": "Slat", "values": [ { "id": "pvc" } ] } ],
  "rules": [ { "id": "r", "effect": "forbid", "message": "No.",
               "combination": { "of": ["slat", "width"], "forbidden": [ ["pvc"] ] } } ]
}
```

`a tuple has 2 scalars, one per property of 'of' (null stands for any value)`. Un n-uplet a un scalaire par propriété, dans l'ordre ; `null` veut dire « n'importe quelle valeur ». Une propriété nombre prend un nombre (`'width' is a number property: its scalar is a number or null, not "1200"`).

**18. Une définition de stade `quote` qui lit une propriété de stade `order`.**

<!-- check: product error="reads order-stage property" -->
```json
{
  "properties": [
    { "id": "side", "type": "choice", "label": "Side", "stage": "order", "values": [ { "id": "l" }, { "id": "r" } ] },
    { "id": "option", "type": "boolean", "label": "Option", "visibleWhen": "side == 'l'" }
  ]
}
```

`quote-stage property 'option' reads order-stage property 'side' (rule 6); a quote-stage definition does not depend on an order-stage property`. Le prix, la visibilité et les limites doivent se calculer au stade devis. Seuls les détails de fabrication (côté d'évacuation, sortie de câble) sont du stade commande.

**19. Un parent qui lit son enfant dans une définition de propriété, ou un composant qui se contient lui-même.**

<!-- check: tariff error="must not read a component value" -->
```json
{
  "products": {
    "panel": { "label": "Panel", "properties": [ { "id": "depth", "type": "number" } ] },
    "shutter": {
      "components": [ { "id": "side", "label": "Side", "accepts": ["panel"] } ],
      "properties": [ { "id": "extra", "type": "boolean", "visibleWhen": "side.depth > 100" } ]
    }
  }
}
```

`a property definition must not read a component value (side.depth); use count() or present()`. Mets la limite dans une **règle** du parent. Un composant qui accepte son propre produit donne `circular containment: shutter -> shutter` ; avec `presentWhen`, `min` doit valoir 0 (`with 'presentWhen', min MUST be 0 or absent`).

**20. Une règle mal formée.**

<!-- check: rule error="exactly one of 'when' and 'combination'" -->
```json
{ "id": "r", "effect": "warn", "when": "width > 1", "message": "Wide.",
  "combination": { "of": ["width", "height"], "forbidden": [ [1, 1] ] } }
```

`a rule has exactly one of 'when' and 'combination'`. Aussi : `message` est obligatoire, `effect` vaut `forbid`, `warn`, `info` ou `request` (pas `block`, pas `error`), et tout membre inconnu est refusé (`unknown member 'title'`). Quand une règle imprimée a un message mais que tu ignores la condition, laisse la règle de côté et signale-la.

### Pièges silencieux : des tarifs valides qui ne font pas ce qu'on voulait

Le valideur ne les voit pas ; les cas, si. Chacun montre la surprise.

- **Un défaut qui ne s'applique pas.** Un candidat qui nomme une valeur inexistante ou non permise, ou qui a le mauvais type, ne s'applique pas, et rien n'est dit : la propriété reste `null`.

Le cas ci-dessous tourne sur le squelette plus cette propriété :

<!-- check: property -->
```json
{ "id": "finish", "type": "choice", "label": "Finish", "default": "zz", "values": [ { "id": "a", "label": "A" } ] }
```

<!-- check: case -->
```json
{ "id": "silent-default",
  "description": "The default 'zz' is not a value of the list: the list stays empty, without any error.",
  "input": { "product": "shutter" },
  "expect": { "status": "ok", "properties": { "finish": { "value": null, "origin": "none" } } } }
```

- **Un défaut nombre écrit en texte** (`"default": "12"` sur un nombre) ne s'applique pas non plus ; écris `12`.
- **Une saisie du mauvais type est ignorée** et listée dans `ignored` : un nombre donné pour une liste (`"values": { "finish": 1 }`) ne choisit rien.
- **Un trou de grille bloque le prix.** Une dimension au-dessus de la dernière valeur d'axe, ou une cellule `null`, donne `price-unavailable` (erreur, statut `blocked`, total `null`), comme une valeur au-dessus de `max` (qui donne aussi `out-of-range`). C'est le comportement voulu, pas une extrapolation à corriger :

<!-- check: case -->
```json
{ "id": "no-cell",
  "description": "3000 x 2500 is a null cell of the grid: the price is unavailable and the item is blocked.",
  "input": { "product": "shutter", "values": { "width": 3000, "height": 2500 } },
  "expect": { "status": "blocked", "lines": [],
              "messages": [ { "code": "price-unavailable", "severity": "error", "on": "base" } ] } }
```

- **Un mauvais format de montant dans un cas est un échec** : `"155"` n'est pas `"155.00"`.

<!-- check: case error="155.00" -->
```json
{ "id": "bad-format",
  "input": { "product": "shutter" },
  "expect": { "unitTotal": "155" } }
```

## 6. La boucle de travail

Travaille à partir des sources dans cet ordre : inventaire (produits, options), squelette, propriétés et valeurs, règles, prix, sens (libellés, codes sémantiques), cas. **Après chaque étape, valide ; après les prix, passe les cas.**

À préparer une fois, depuis la racine du dépôt (Node 22 ou plus, rien à installer ; sans l'alias, écris la commande complète `node ../tools/reader/bin/oqf.js`) :

```bash
alias oqf='node ../tools/reader/bin/oqf.js'
```

1. **Écris** le paquet (`my-tariff/tariff.json`, `my-tariff/conformance/cases.json`), puis le manifeste :

```bash
node ../agent-kit/tools/make_manifest.mjs my-tariff
```

2. **Valide** (un paquet passe aussi ses cas). Se termine par `valid (n warning(s))` ou `INVALID`, code de sortie 0 ou 1. Corrige chaque erreur, lis chaque avertissement.

```bash
oqf validate my-tariff
```

3. **Évalue** une configuration (`input.json` est l'`input` d'un cas) : affiche tout le résultat (valeurs, messages, lignes, totaux). Sert à voir ce que fait le tarif, jamais à écrire une valeur attendue.

```bash
oqf eval my-tariff input.json
```

4. **Banc de prix** (`bench`) : un tableau de prix du fournisseur, une ligne par prix. Les colonnes `product` et `expected` sont obligatoires, toute autre colonne est un id de propriété (`composant.propriété` pour un produit dans un composant), une cellule vide est une absence de saisie ; `expected` est un prix (point ou virgule) ou `blocked` ou `on-request`. Il se termine par `BENCH: PASS (n of n)` ou `BENCH: FAIL (k of n)`. Quand tous les échecs sont le prix attendu multiplié par le même nombre, il le dit : c'est un changement général de prix, pas de nombreuses erreurs.

<!-- check: bench -->
```csv
id;product;width;height;expected;source
defaults;shutter;;;155,00;price list p. 3
wide-high;shutter;1800;2200;260;price list p. 3
```

```bash
oqf bench my-tariff prices.csv
```

5. **Verdict** : valide, au moins un cas, aucun cas en échec. Se termine par `VERDICT: SUCCESS (...)` ou `VERDICT: FAILED - <raison>` ; un tarif sans aucun cas est `FAILED` (rien ne prouve les prix).

```bash
oqf verdict my-tariff
```

Disponibles aussi : `oqf test my-tariff` (passe les cas, montre chaque écart avec attendu et obtenu), `oqf verdict my-tariff --json`. Quand un cas échoue, il y a trois suspects : le tarif (un nombre mal recopié, une règle manquante), le cas (une quantité ou un arrondi mal lus), ou les sources (elles se contredisent). **Dis lequel tu crois et pourquoi ; ne change jamais un nombre seulement parce que le lecteur en a affiché un autre.** Quand deux sources se contredisent, liste les deux et ne choisis pas.

Le travail est fini quand `oqf verdict` affiche `VERDICT: SUCCESS` et que tu as listé ce que tu as laissé de côté (ce que tu n'as pas compris, chaque `x-assumption`, chaque limite que les sources ne donnent pas).

Pour aller plus loin : [le guide d'écriture](ai-assisted-authoring.fr.md) (sources, méthode, origine des cas), [convertir un tarif existant](converting-existing-tariffs.fr.md), le kit de conversion pour un agent autonome (le dépôt `agent-kit`), [la spécification](../spec/0.4/fr/oqf-0.4.fr.md). Pour donner au tarif une liste de prix imprimée (module facultatif, Partie 3) : [imprimer votre tarif](print-your-tariff.fr.md), [écrire un modèle d'impression](write-a-print-model.fr.md). Pour lui donner des bons de commande fournisseur (module facultatif, Partie 4) : [les bons de commande](order-forms.fr.md).
