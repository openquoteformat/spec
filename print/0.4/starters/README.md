# Starter models for printing / Modèles de départ pour l'impression

CC0. Informative (Part 3 §14). Five styles and four page layouts, with no brand and no hand-written amount: every price is asked of the reader.

## Use

1. Copy the folder of a style into `print/models/<name>/` of your package (for example `print/models/classic/`).
2. Copy the files of `layouts/*.liquid` into `print/shared/layouts/` (`flow.liquid` is the page layout of every starter: it is required; the others only if you call them) and the rules of `layouts/layouts.css` into your style sheet.
3. List the model in `print/manifest.json` (`path`, `template: "main.liquid"`, `rights`), then seal the files in the package manifest.
4. Make it yours: a model of your own with `"extends": "models/classic/settings.json"`, its own `theme` variables (§4.3), its logo, its fonts.

| Style | Look |
|---|---|
| `classic` | a paper list: a serif, a thin rule, light borders |
| `modern` | airy: sans-serif, flat heads, generous margins |
| `inventive` | magazine: big titles, shapes, large type |
| `catalogue` | commercial: a title in a colour band, large images |
| `dense-list` | a long list in small type, no cover, no image |

Layouts (Part 3 §6.4): `table-and-photo`, `two-columns`, `photo`, `product-page`; in a Markdown page: `[table-and-photo vr_alu37 photo=shutter.svg side=left]`; `photo` is an image of the package (a file of `print/images/`, here `shutter.svg` of the roller-shutter example) or a path of the package.
Rights needed by a model: `tariff.read`, `price.compute`.

## Utilisation

1. Copiez le dossier d'un style dans `print/models/<nom>/` de votre paquet (par exemple `print/models/classic/`).
2. Copiez les fichiers de `layouts/*.liquid` dans `print/shared/layouts/` (`flow.liquid` est la mise en page de chaque style : indispensable ; les autres seulement si vous les appelez) et les règles de `layouts/layouts.css` dans votre feuille de style.
3. Déclarez le modèle dans `print/manifest.json` (`path`, `template: "main.liquid"`, `rights`), puis scellez les fichiers dans le manifeste du paquet.
4. Faites-le vôtre : un modèle à vous avec `"extends": "models/classic/settings.json"`, ses variables `theme` (§4.3), son logo, ses polices.
Gabarits : en page Markdown, `[table-and-photo vr_alu37 photo=shutter.svg side=left]` ; `photo` est une image du paquet (fichier de `print/images/`).

Droits nécessaires : `tariff.read`, `price.compute`.
