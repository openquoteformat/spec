# Imprimer votre tarif

> Guide, non normatif. Les règles sont dans la [partie 3, Impression](../spec/0.2/fr/part-3-print.fr.md) et dans la [référence des fonctions](../spec/0.2/fr/annex-a-functions.fr.md).

Pour un fournisseur, un revendeur ou un éditeur de logiciel qui a un tarif OpenQuote Format et veut une **liste de prix, une fiche produit ou un catalogue en PDF**, en une ou plusieurs langues, avec des prix qui ne peuvent pas s'écarter du tarif.

## 1. Ce que vous obtenez

Un paquet qui porte un dossier `print/` (partie 3 §2) peut être imprimé. Le dossier contient des **modèles d'impression** : gabarits, pages Markdown, styles, polices, images. Un modèle ne contient jamais un prix. Il contient des balises comme `{% grid %}` ou `{% price %}` qui **interrogent le lecteur** pour obtenir le montant au moment où le document est fabriqué, et qui marquent chaque montant écrit. À la fin, un **contrôle** rejoue chaque montant imprimé auprès du lecteur et le cherche dans le texte du PDF.

```
tarif + modèle print/ ──▶ build ──▶ HTML ──▶ pdf ──▶ PDF ──▶ check ──▶ « tous les montants concordent »
        (le lecteur répond à chaque prix)       (un moteur)      (rejeu + texte du PDF)
```

Si le fournisseur change le tarif et réimprime, les chiffres suivent. Si un modèle contient un montant tapé à la main, le contrôle le dit (règle P9).

## 2. Ce qu'il faut

- Node 22 ou plus, et les deux dépôts côte à côte : `spec` (les exemples) et `tools` (le lecteur et l'outil d'impression).
- `cd tools/print && npm install` (une fois). Dépendances de l'outil : LiquidJS, markdown-it, pdf-lib, une bibliothèque de QR code.
- Google Chrome ou Chromium pour le PDF (définissez `OQF_CHROME` s'il n'est pas trouvé), et `pdftotext` et `pdfinfo` (poppler) pour le contrôle.

Gotenberg (un serveur de conversion au-dessus de Chromium) et Paged.js (inclus dans l'outil) sont des moteurs facultatifs ; Chrome est le moteur par défaut.

## 3. Imprimer un exemple en trois commandes

Les exemples de `spec/examples/` qui portent un dossier `print/` (une liste de prix classique, une fiche produit moderne, un catalogue, en français et en anglais) sont le moyen le plus rapide de voir la chaîne fonctionner. Lancez ces commandes depuis `tools/reader` :

```
node bin/oqf.js print build ../../spec/examples/roller-shutter price-list --language fr --out /tmp/volets
node bin/oqf.js print pdf   /tmp/volets --out /tmp/volets/price-list.pdf
node bin/oqf.js print check ../../spec/examples/roller-shutter /tmp/volets --pdf /tmp/volets/price-list.pdf
```

1. **`build`** lit le paquet et le modèle, demande chaque montant au lecteur, et écrit `main.html`, les images et `report.json` dans `--out`.
2. **`pdf`** transforme le HTML en PDF. Le papier et les marges viennent du CSS du modèle (`@page`).
3. **`check`** rejoue chaque montant et le compare au centime, cherche chaque montant dans le texte du PDF, et se termine par `check: OK`, ou par le code de sortie 3 et la liste des écarts.

Autres modèles du même paquet : `product-sheet`, `catalogue`. Autre langue : `--language en`. Autre papier : `--paper A3-landscape`, pour un modèle dont le manifeste déclare ce papier dans `formats` (règle P6 ; l'exemple pergola déclare l'A3 paysage, le volet roulant non).

Ouvrez `main.html` dans un navigateur pour voir la version écran ; `oqf print preview <paquet>` sert un aperçu en direct des pages Markdown pendant que vous les écrivez.

## 4. Lire le verdict

`report.json` et la sortie de `check` suivent la partie 3 §13.2. Le contrôle réussit quand ces listes sont vides : `replay.mismatches` (un montant que le lecteur ne donne plus), `pdf.missing` (un montant absent du PDF, par exemple une grille coupée par le moteur), `unmarked` (un nombre suivi d'un symbole monétaire hors d'une marque), `links.broken`, `resources.remote` (une adresse hors du paquet, ou une demande bloquée parce que le réseau est coupé pendant le rendu du document, partie 3 §2.3), `hashes.bad` (un fichier de `print/` qui n'est pas celui du manifeste du paquet) et `errors` (une erreur visible dans la page).

| Le contrôle dit | En général |
|---|---|
| `mismatches` | le tarif a changé depuis la fabrication du HTML : refaire le build |
| `missing` | un tableau est plus large que le papier : paysage, page A3 nommée, ou style `dense` (partie 3 §8.5) |
| `unmarked` | un montant a été tapé dans un gabarit : utiliser `{% price %}` ou le déclarer avec `{% manual %}` (partie 3 §7.4) |
| `hashes.bad` | un fichier de `print/` a changé : inscrire son nouveau `sha256` dans le manifeste du paquet (règle P3) |
| `resources.remote` | un style, une image ou un script demande quelque chose hors du dossier du document : mettre le fichier dans `print/` |

## 5. Tout imprimer d'un coup

`oqf print validate <paquet>` vérifie les règles P1 à P9 de la partie 3 §15 sur le dossier `print/`. Pour fabriquer tous les modèles de tous les exemples dans les deux langues, avec le contrôle, utilisez le script de l'outil d'impression :

```
node ../print/bin/render-examples.mjs /tmp/galerie --engines chrome --languages en,fr
```

Le résultat est la [galerie](https://openquoteformat.org/fr/print/gallery/) de ce site : un PDF par exemple, par modèle et par langue.

## 6. Imprimer votre propre tarif

1. Copiez le dossier `print/` de l'exemple le plus proche dans votre paquet, avec le modèle que vous préférez. Choisissez un style dans la [galerie](https://openquoteformat.org/fr/print/gallery/).
2. Dans `print/manifest.json`, mettez dans `target.tariff` l'identifiant de votre tarif et dans `target.versions` les versions qu'il accepte (règle P7). Le tarif doit être en `EUR` : l'impression d'une autre monnaie est refusée.
3. Remplacez les produits nommés dans les gabarits (`vr_alu37`, …) par les vôtres : la [référence des fonctions](https://openquoteformat.org/fr/functions/) dit ce que prend chaque balise.
4. Mettez votre logo et vos polices dans `print/images/` et `print/fonts/` ; ce sont des fichiers du paquet, jamais des adresses (règle P2).
5. Listez chaque fichier de `print/` avec son `sha256` dans `files` du manifeste du paquet, et ajoutez `"modules": ["print"]` (partie 1 §1.1).
6. Lancez `oqf print validate`, puis build, pdf et check comme ci-dessus.

Ensuite : [écrire un modèle d'impression](write-a-print-model.fr.md), ou [écrire un moteur de rendu](implementing-a-print-renderer.fr.md) si vous faites du logiciel.
