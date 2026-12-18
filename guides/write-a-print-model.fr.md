# Écrire un modèle d'impression

> Guide, non normatif. Les règles sont dans la [partie 3, Impression](../spec/0.2/fr/part-3-print.fr.md) ; chaque balise et chaque filtre est dans la [référence des fonctions](../spec/0.2/fr/annex-a-functions.fr.md).

Un **modèle d'impression** est une façon d'imprimer un tarif : une liste de prix, une fiche produit, un catalogue. Ce guide en construit un à partir de rien, avec l'exemple fictif des volets roulants (`spec/examples/roller-shutter`).

## 1. Où vit un modèle

```
print/
  manifest.json                      les modèles, le papier, les droits
  models/price-list/
    settings.json                    style, papier, pied de page, ce qui s'affiche
    main.liquid                      le gabarit (ou pages/*.md pour un modèle en Markdown)
    style.css                        l'aspect de ce modèle
  shared/layouts/flow.liquid         une mise en page extérieure partagée par les modèles
  shared/theme.css                   couleurs et polices partagées par les modèles
  locales/fr/…                       variantes françaises de n'importe quel fichier ci-dessus
  data/spec.json                     tableaux à imprimer avec matrix, cell, price_text
  images/  fonts/  libs/             fichiers du paquet, jamais des adresses
```

Tout ce qui est dans `print/` est un fichier du paquet : il est listé avec son `sha256` dans `files` du manifeste du paquet, et un octet changé est une nouvelle version du paquet (partie 3 §2.2).

## 2. Déclarer le modèle

Dans `print/manifest.json`, un modèle est une entrée de `models` :

```json
{
  "id": "price-list",
  "label": { "en": "Price list (classic)", "fr": "Liste de prix (classique)" },
  "pattern": "price-list",
  "scopes": ["tariff"],
  "default": true,
  "path": "models/price-list/",
  "page": { "size": "A4", "orientation": "portrait" },
  "template": "main.liquid",
  "rights": ["price.compute", "tariff.read"]
}
```

- `pattern` dit à quoi sert le modèle : `price-list` (tout le tarif), `product-sheet` (un produit), `catalogue` (des pages), `dense-list`. C'est une étiquette pour les personnes et les outils ; les modèles de la galerie l'emploient.
- `scopes` dit ce que le modèle imprime : le `tariff`, un `product`, une gamme.
- `template` est un fichier Liquid ; un modèle en Markdown emploie `pages` à la place (§5).
- `rights` liste ce que le gabarit peut appeler (`tariff.read`, `price.compute`, `forms.fill`, …). Un gabarit qui appelle une fonction dont le droit n'est pas déclaré est refusé (règle P8).

## 3. Écrire le gabarit

Le gabarit est du [LiquidJS](https://liquidjs.com/) (le langage de Shopify et de Jekyll, proche de Twig). Il étend une mise en page et remplit son bloc `body` :

```liquid
{% layout "layouts/flow" %}
{% block body %}
  <h1>{{ tariff.label }}</h1>

  <h2>{{ "vr_alu37" | product }}</h2>
  <p>{% from product: "vr_alu37" %}</p>

  {% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500", highlight: "1200x1500" %}
  {% options product: "vr_alu37", property: "operation", width: 1200, height: 1500 %}
  {% example product: "vr_alu37", width: 2300, height: 2100, operation: "radio" %}
{% endblock %}
```

- Un **filtre** (`{{ "vr_alu37" | product }}`) trouve ou met en forme une valeur. Une **balise** (`{% grid … %}`) écrit un bloc de HTML. Les deux sont listés, avec leurs paramètres et un exemple chiffré, dans la [référence des fonctions](https://openquoteformat.org/fr/functions/).
- Chaque montant vient du lecteur. Vous ne pouvez pas en taper un, et vous ne le devez pas : la règle P1 refuse un gabarit qui contient un montant écrit à la main, et le contrôle trouve les montants hors d'une marque (P9).
- Les noms sont anglais. Les alias français (`{% grille produit: "vr_alu37" %}`) donnent la même sortie ; employez l'un ou l'autre, même dans un seul fichier.
- Ce que reçoit un gabarit (`tariff`, `lang`, `paper`, `settings`, `data`, …) est dans la partie 3 §5.5.

### Le style

`settings.json` donne son aspect au modèle. Les classes `oqf-*` sont le contrat entre les balises et le CSS (partie 3 §4.3) ; un modèle ajoute ses propres classes et sa feuille de style :

```json
{
  "id": "price-list",
  "css": ["style.css"],
  "paper": "A4-portrait",
  "theme": { "--oqf-accent-color": "#1f4d3a" },
  "show": { "cover": true, "contents": true },
  "footer": { "left": "Aldermere", "right": "{pagination}" }
}
```

Les mêmes balises avec une autre feuille de style donnent une liste **classique** (empattements, filets, tableaux), une fiche **moderne** (sans empattement, beaucoup d'espace, couleurs franches), une page **inventive** de magazine (grandes photographies, grilles asymétriques), un **catalogue** ou une **liste dense** (petits caractères, beaucoup de colonnes). La [galerie](https://openquoteformat.org/fr/print/gallery/) montre chacun d'eux.

## 4. Les langues

Imprimer le même modèle en plusieurs langues se fait en deux temps :

1. Les balises suivent la langue du build : libellés, formats de nombre (`1 234,50 €` en français, `1,234.50 €` en anglais) et phrases générées à partir des formes de prix.
2. Le texte que vous écrivez suit `lang`, soit en ligne (`{% if lang == "fr" %}Tarif{% else %}Price list{% endif %}`), soit par un **fichier de variante** : `print/locales/fr/models/price-list/main.liquid` remplace le fichier de base quand on construit avec `--language fr`. `fr-BE` est essayé avant `fr`, puis la langue par défaut (partie 3 §6.6). Un modèle sans variante imprime le texte de base.

`defaultLocale` et `locales` du manifeste disent quelles langues le modèle offre.

## 5. Un modèle écrit en Markdown

Un **modèle de pages** est un dossier de pages Markdown, une feuille chacune, dans l'ordre de leurs noms de fichier. Un auteur qui n'est pas développeur peut en écrire un. Les balises ont une forme courte (partie 3 §6.3) :

```markdown
---
title: Volets roulants
paper: A4 portrait
---
# Volet roulant alu 37

[grid vr_alu37 widths=800-1600 dividers=auto]

À partir de {price vr_alu37.base min}. Avec la commande radio : {price vr_alu37.operation.radio w1200 h1500}.

[options vr_alu37 operation columns=2]

::: note Bon à savoir
Les prix sont en euros, hors taxes.
:::
```

Dans le manifeste, ce modèle a `"pages": ["pages/01.md"]` (un tableau des fichiers de pages) à la place de `"template"`, et ses pages peuvent avoir leur propre papier dans l'en-tête (`paper: A3 landscape`) : l'outil les fusionne en un seul PDF.

## 6. Des tableaux venus de `data/`

Un tableau qui n'est pas une grille de prix, comme un supplément de couleur, est un fichier de `print/data/`, offert aux gabarits sous le nom `data.<fichier>` :

```json
{ "matrix": { "groups": [{ "product": "win_basic", "table": "win_basic_price", "rows": "900-1500", "columns": "800-1500" }] } }
```

```liquid
{{ data.spec.matrix | matrix }}
```

`matrix` imprime un tableau fait de grilles de prix, avec une sélection de lignes et de colonnes ; `cell` et `price_text` impriment une valeur d'un tableau, comme nombre ou comme `+8 %`. Chaque montant reste marqué et rejoué par le contrôle.

## 7. Vérifier ce que vous avez écrit

```
node tools/reader/bin/oqf.js print validate spec/examples/roller-shutter          # règles P1 à P9
node tools/reader/bin/oqf.js print build    spec/examples/roller-shutter price-list --out /tmp/out
node tools/reader/bin/oqf.js print pdf      /tmp/out --out /tmp/out/price-list.pdf
node tools/reader/bin/oqf.js print check    spec/examples/roller-shutter /tmp/out --pdf /tmp/out/price-list.pdf
```

`validate` lit vos fichiers ; `check` lit le résultat. Un modèle est terminé quand les deux se taisent. La suite : [imprimer votre tarif](print-your-tariff.fr.md), et [écrire un moteur de rendu](implementing-a-print-renderer.fr.md) si votre propre logiciel doit le faire.
