# Faire vos propres documents avec le tarif d'un fournisseur

> English: [make-your-own-documents.md](make-your-own-documents.md)

> Guide, non normatif. Les règles sont dans la [partie 5, Édition du revendeur](../spec/0.4/fr/part-5-edition.fr.md) (brouillon de travail 0.4).

Pour un **revendeur** qui a le tarif OpenQuote Format d'un fournisseur et veut sa propre liste de prix : ses favoris, ses noms, son logo, ses prix de vente. Les fournisseurs et les réseaux trouveront ce qui les concerne aux sections 5 et 8.

## 1. Le principe

Vous ne modifiez jamais le tarif. Vous écrivez vos choix dans **un seul fichier à côté**, `dealer-settings.json`, et l'outil les applique. Quand le fournisseur publie le tarif suivant, vous redonnez le même fichier.

```
tarif du fournisseur ───┐
                        ├──▶ build ──▶ HTML ──▶ pdf ──▶ PDF ──▶ check
dealer-settings.json ───┘
```

Ce fichier contient vos remises. **Gardez-le pour vous** : donnez vos documents, pas ce fichier.

## 2. Voir un exemple

Installez les outils comme dans [Imprimer votre tarif](print-your-tariff.fr.md), section 2. L'exemple [dealer-edition](../examples/dealer-edition/) fait trois documents avec un seul tarif. Depuis `tools/reader` :

```
node bin/oqf.js print build ../../spec/examples/showcase --settings ../../spec/examples/dealer-edition/both.json --language fr --out /tmp/deux
node bin/oqf.js print pdf   /tmp/deux --out /tmp/deux/document.pdf
node bin/oqf.js print check ../../spec/examples/showcase /tmp/deux --pdf /tmp/deux/document.pdf --settings ../../spec/examples/dealer-edition/both.json --language fr
```

`check: OK` veut dire que chaque prix imprimé est le prix de vente que donne le lecteur. Recommencez avec `supplier.json` et `white-label.json`, ou avec `--language en` pour `build` et pour `check`.

## 3. Écrire votre fichier

La visionneuse (`tools/viewer-html`) écrit les favoris et les noms à votre place : ouvrez le tarif, marquez des produits avec l'étoile, ouvrez **Mes réglages**, enregistrez. Complétez ensuite le fichier avec votre société et vos conditions :

```json
{ "oqf": "0.4",
  "company": { "name": "Harbour Home", "address": "4 Quay Street\nAB1 2CD Exampleton", "phone": "+44 20 7946 0000",
               "legal": [ { "label": { "en": "Company number", "fr": "Numéro d’entreprise" }, "value": "00000000" } ] },
  "conditions": { "demo": [ { "oqf": "0.4", "layer": "dealer", "supplier": "demo",
                              "codes": { "*": { "discounts": ["40", "5"], "coefficient": "2.1" } } } ] },
  "editions": { "demo_shutters": { "oqf": "0.4", "tariff": { "id": "demo_shutters" },
      "marks": [ { "target": { "product": "vr_alu37" }, "uses": ["favorite"] } ],
      "names": { "en": { "products.vr_alu37.label": "Comfort shutter 37" },
                 "fr": { "products.vr_alu37.label": "Volet Confort 37" } },
      "identity": { "signature": "both" },
      "print": { "content": "favorites", "prices": "sale", "language": "fr" } } } }
```

- `conditions` est rangé par fournisseur (`supplier.id` du tarif), `editions` par tarif (`tariff.id`). Un seul fichier sert pour tous vos fournisseurs.
- Le logo est écrit dans le fichier, dans `company.logo`, sous forme d'adresse `data:` en base64. Sur macOS ou Linux : `echo "data:image/png;base64,$(base64 < logo.png | tr -d '\n')"`. 600 pixels de large suffisent.
- Sans conditions pour le fournisseur, l'outil imprime les prix catalogue, et le document le dit.

## 4. Choisir ce qui s'imprime

| Vous voulez | Écrivez |
|---|---|
| tout | `"content": "all"` |
| vos favoris | `"content": "favorites"`, et des marques avec l'usage `favorite` |
| une sélection pour ce document | `"content": "marked"`, et des marques avec l'usage `print` |
| une gamme entière | une marque dont la cible est `{ "range": "renovation" }` |
| une option ou une valeur laissée de côté | une marque avec `{ "property": "operation", "value": ["solar"] }` et l'usage `omit`. Le document dit qu'elle existe |
| aucun prix | `"prices": "none"` |

Un frais que le fournisseur ne facture qu'à vous (une palette renforcée, par exemple) n'a pas de prix de vente : l'outil le laisse de côté et vous le dit.

Le modèle a aussi des options : page de garde, sommaire, coupures de page, titre, présentation, conditions. Elles vont dans `print.options`, et les textes par langue dans `print.texts`. La liste est dans `tools/print/models/dealer/settings.json`.

## 5. Choisir qui signe

| `signature` | Le document porte |
|---|---|
| `both` | votre nom et celui du fournisseur |
| `supplier` | le fournisseur seul |
| `dealer` | vous seul (marque blanche) |
| `neutral` | personne |

`dealer` et `neutral` retirent le fournisseur : **il vous faut son accord**. Un fournisseur peut écrire sa décision dans son tarif ou dans vos conditions (`whiteLabel` : `forbidden`, `allowed` ou `required`). S'il n'a rien dit, vous déclarez avoir son accord, en votre nom :

```json
"identity": { "signature": "dealer", "declaration": { "date": "2026-12-22", "company": "Harbour Home" } }
```

Sans ce droit, l'outil garde les deux noms et le dit. Renommez aussi le tarif (`tariff.label`) : son titre contient souvent le nom du fournisseur. Le contrôle cherche ce qui reste de ce nom dans le texte ; il ne sait pas lire une image, regardez donc les images vous-même.

## 6. Plusieurs langues

Donnez chaque nom dans chaque langue de vos documents. Un nom donné dans une seule langue sert aussi dans les autres : un produit garde une seule identité. `--language` choisit la langue d'un document sans changer le fichier.

## 7. Quand le tarif change

Redonnez le même fichier avec le nouveau tarif. La visionneuse vous dit quels produits sont nouveaux et quels produits marqués ont disparu ; vos marques et vos noms pour ceux-ci sont gardés, au cas où ils reviendraient. Réimprimez : chaque page porte la version et une référence du tarif dont elle vient.

## 8. Un réseau et ses agences

Un réseau donne son apparence et laisse chaque agence signer. Il écrit une édition avec son logo (`identity.network`), ses couleurs (`print.colors`) et ce qu'il fixe (`locked`), sans société ni déclaration, et la met dans le paquet sous le nom `edition/edition.json` (partie 5 §8.2). Chaque agence ouvre le paquet avec son propre fichier de paramètres.

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters" },
  "identity": { "network": { "name": "Horizon Network" } },
  "print": { "colors": { "primary": "#1f5a43", "secondary": "#b8862b" } },
  "locked": ["identity.network", "print.colors"] }
```

Un paquet que vous donnez ne contient jamais de conditions, d'accords ni de fichier de paramètres (règle E7).

## 9. Ce que l'outil peut dire

L'outil écrit ses messages en anglais.

| Message | Que faire |
|---|---|
| the signature "dealer" is blocked | obtenir l'accord du fournisseur, puis ajouter la déclaration, avec le nom exact de votre société |
| no sale conditions for this supplier | ajouter `conditions` sous le `supplier.id` du tarif |
| nothing is left to print | marquer des produits, ou choisir `"content": "all"` |
| not printed, a charge to the dealer | rien : c'est pour vous, pas pour votre client |
| une couleur en devient une autre (« becomes ») | rien, ou choisir une couleur plus foncée : le texte devait rester lisible |
| `names_left` dans le rapport | un nom du fournisseur reste : renommer le texte qui le contient |

Ensuite : [Imprimer votre tarif](print-your-tariff.fr.md) pour le verdict du contrôle, [Écrire un modèle d'impression](write-a-print-model.fr.md) pour une mise en page à vous.
