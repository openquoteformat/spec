# OpenQuote Format 0.4 — Partie 3 : Impression (brouillon de travail)

Statut : **brouillon de travail 0.4**. Ce fichier est le miroir français de [part-3-print.md](../en/part-3-print.md), qui est le texte normatif ; en cas de différence, le texte anglais prévaut.

La Partie 3 est un **module facultatif**. Elle dit comment un paquet s'imprime : comment une liste de prix, une fiche produit ou un catalogue se fabrique à partir d'un tarif et du dossier `print/` de son paquet, en HTML pour l'écran et en PDF. Un lecteur de la Partie 1 n'en a pas besoin, l'ignore, et reste conforme (Partie 0 §4.5). Les mots DOIT, NE DOIT PAS, DEVRAIT, PEUT se lisent comme dans la RFC 2119.

Le module repose sur une idée : **le tarif ne porte rien pour l'impression, et l'impression ne recopie jamais un prix**. Tout ce qui décide de l'aspect d'un document vit dans `print/`, qui désigne les éléments du tarif ; chaque montant imprimé est demandé à un lecteur de la partie 1 au moment de l'impression, et il est marqué pour pouvoir être redemandé ensuite.

Sommaire : 1 Portée et principes · 2 Le dossier `print/` · 3 Le manifeste d'impression · 4 Réglages de modèle et style · 5 Gabarits · 6 Pages Markdown · 7 Balises de prix et montants · 8 Pages, papier et sauts de page · 9 Médias et images · 10 La fin du rendu · 11 Fonctions avancées · 12 Bibliothèques dans le paquet · 13 Le contrôle · 14 Styles et thèmes · 15 Règles du module d'impression · 16 Hors de la 0.4 · Annexe A Référence des fonctions

Les noms officiels des fonctions de gabarit sont **anglais** ; chacun a un **alias français** (Annexe A) qu'un modèle peut employer à la place, et un moteur DOIT accepter les deux. Les exemples ci-dessous emploient les noms officiels.

---

## 1. Portée et principes

### 1.1 Ce que définit cette partie

- le dossier `print/` d'un paquet et ses fichiers (§2) ;
- son manifeste `print/manifest.json` et les réglages de chaque modèle (§3, §4) ;
- le langage de gabarit, les pages Markdown et leur syntaxe courte (§5, §6) ;
- les balises et filtres qui demandent des montants au lecteur, et la façon dont chaque montant est marqué (§7) ;
- le papier, les pages nommées et les sauts de page (§8) ;
- les images, la fin du rendu, les QR codes, les liens, les champs de formulaire PDF (§9 à §11) ;
- les bibliothèques portées par le paquet (§12) ;
- le contrôle qui prouve qu'un document dit ce que dit le tarif (§13).

Les noms, les paramètres et le HTML écrit par chaque fonction de gabarit sont dans l'Annexe A, générée à partir du catalogue `print/0.4/functions.json`, et normative.

Elle ne définit pas le moteur de PDF : un moteur de rendu PEUT employer n'importe quel programme qui transforme du HTML et du CSS Paged Media en PDF (§8.6).

### 1.2 Principes

1. **Séparation.** Un document de tarif NE DOIT PAS porter le module d'impression sous ses propres noms : un membre `print`, ou un membre dont le nom commence par `x-print`, à la racine du tarif est refusé (règle P4). `print/` désigne les éléments du tarif par leurs identifiants et chemins (`products.vr_alu37`, `tables.alu37_base`), jamais l'inverse.
2. **Le lecteur ignore `print/`.** Un paquet sans `print/`, ou avec un `print/` qu'un lecteur ne connaît pas, se chiffre exactement de la même façon. Un module NE DOIT PAS changer le résultat d'une évaluation (partie 0 §4.5).
3. **Tout est imprimable par défaut.** Sans `print/`, un moteur de rendu PEUT imprimer tout le tarif dans l'ordre du tarif, avec sa propre mise en page (§2.4). `print/` sert à choisir, à disposer, à expliquer et à habiller.
4. **Une seule source HTML.** Le même HTML sert l'écran, le PDF et le papier. La spécification fixe le HTML, le CSS et les attributs de données d'un document, jamais le moteur qui fait le PDF.
5. **Un prix imprimé est calculé, jamais copié.** Chaque montant vient du tarif, par une balise qui interroge un lecteur de la partie 1, et porte `data-amount` (§7.2). Un nombre écrit à la main n'est permis que s'il est déclaré (§7.4).
6. **Rien du réseau.** Un document ne charge rien depuis l'extérieur du paquet (§2.3, §12). Un lien hypertexte peut pointer dehors ; une ressource, non.
7. **Les niveaux d'un modèle.** Niveau 1, les réglages (couleurs, polices, logo, marges) ; niveau 2, le choix et l'assemblage des pages ; niveau 3, du CSS libre sous le contrat du §4.3 ; niveau 4, gabarits et scripts. Les niveaux 1 et 2 sont du JSON et du Markdown qu'un formulaire ou un assistant peut éditer ; les niveaux 3 et 4 sont pour qui écrit du code.

### 1.3 Termes de cette partie

**module d'impression** — le dossier `print/` d'un paquet et le programme qui en fait des documents. **moteur de rendu d'impression** — un programme qui met en œuvre cette partie. **modèle** — une façon d'imprimer un paquet (liste de prix, fiche produit, catalogue) ; un dossier de `print/` avec réglages et gabarits. **gabarit** — un texte du langage de gabarit (§5) qui produit du HTML. **balise** et **filtre** — les deux sortes de fonction de gabarit (§5.1). **page** — une unité du document qui commence sur une nouvelle feuille (`oqf-page`, §8.4) ; une **page Markdown** est un fichier du §6. **page nommée** — une page qui a son propre format de papier (§8.3). **marque de montant** — l'attribut `data-amount` et les attributs qui permettent de le redemander (§7.2). **contrôle** — §13.

### 1.4 Un petit exemple complet

Un paquet qui imprime le tarif de volets roulants des exemples, avec un modèle :

```
demo_shutters/
  manifest.json            liste tous les fichiers ci-dessous, print/ compris, avec leur empreinte
  tariff.json
  print/
    manifest.json
    models/price-list/
      settings.json
      main.liquid
    shared/layouts/flow.liquid
```

`print/models/price-list/main.liquid` :

```liquid
{% layout "layouts/flow" %}
{% block body %}
  <h1>{{ tariff.label }}</h1>
  <p>Volets {% from product: "vr_alu37" %}</p>
  {% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500" %}
{% endblock %}
```

Le moteur demande chaque montant au lecteur et écrit, pour le premier :

```html
<span class="oqf-from" data-oqf="from">à partir de <span class="oqf-price" data-product="vr_alu37" data-input='{"width":800,"height":1000}' data-amount="150.00">150,00 €</span></span>
```

Si le fournisseur change la grille de `tariff.json` et imprime de nouveau sans toucher à `print/`, les nombres suivent le tarif. Si le contrôle (§13) rejoue le document contre le nouveau tarif, le document et le lecteur restent d'accord.

![De la copie du paquet au PDF contrôlé](../assets/build-chain.fr.svg)

---

## 2. Le dossier `print/`

### 2.1 Arborescence

```
print/
  manifest.json             obligatoire : le manifeste d'impression (§3)
  libs/                     bibliothèques du paquet, chacune déclarée dans `libs` (§12)
  models/<id>/              un dossier par modèle
    settings.json           les réglages du modèle (§4)
    main.liquid             le gabarit d'un modèle au fil de l'eau (§6.5), ou
    pages/*.md              les pages Markdown d'un modèle à pages (§6)
    style.css               style facultatif du modèle (§4.3)
    preview.png             aperçu facultatif
  shared/                   ce que plusieurs modèles partagent
    layouts/*.liquid        mises en page de document et de page (§5.2, §6.4)
    blocks/*.liquid         blocs (§5.3)
    components/*.liquid     composants (§5.3)
    theme.css               style facultatif partagé par les modèles
  data/*.json               fichiers de données lus par les gabarits comme `data.<nom>` (§5.5), avec empreinte comme tout fichier
  images/                   images réservées à l'impression (§9)
  fonts/                    polices, quand le document n'emploie pas celles du système
  media.json                l'index des médias (§9.2), facultatif
  locales/<tag>/            variantes par langue des pages et des textes, mêmes chemins que ci-dessus (§6.6)
```

Un moteur DOIT trouver un modèle par son `path` dans le manifeste, jamais en parcourant les dossiers. Les noms des sous-dossiers de `models/` et `shared/` sont des conventions, sauf `libs/` et `manifest.json` : un manifeste PEUT nommer n'importe quel chemin sous `print/`.

![Arborescence d'un paquet avec un module d'impression](../assets/package-tree.fr.svg)

### 2.2 Fichiers et empreintes

Les fichiers de `print/` sont des fichiers du paquet comme les autres : chacun est listé dans `files` du manifeste du paquet `manifest.json` (partie 1 §1.1) avec son SHA-256, et un lecteur DOIT rejeter le paquet si une empreinte ne correspond pas. Un fichier de `print/` absent de cette liste rend le paquet invalide (règle P3).

La version du manifeste du paquet et la version du tarif sont indépendantes : un manifeste de paquet de la 0.4 (avec `modules`) PEUT accompagner un tarif dont `oqf` vaut `"0.1"`, et un lecteur de la 0.4 lit ce tarif. `print` dans le manifeste d'impression est la version de la partie 3 seulement.

Conséquence voulue : **une modification d'un gabarit, d'un style ou d'une image de `print/` est une nouvelle version du paquet**, parce que son empreinte change, et donc son manifeste. Le tarif ne change pas : le nouveau paquet garde `tariff.version` quand ce qui calcule est le même (`tariff.json` et les fichiers de son `include`, partie 1 §1.1), une commande qui porte `tariff.contentSha256` passe toujours (partie 2 §2), et un programme qui publie des paquets DEVRAIT donner à une telle modification une nouvelle version de paquet dans son propre canal (une version du module d'impression, le membre `version` du §3.1).

```json
{
  "oqf": "0.4",
  "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "modules": ["print"],
  "files": [
    { "path": "tariff.json", "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08" },
    { "path": "print/manifest.json", "sha256": "60303ae22b998861bce3b28f33eec1be758a213c86c93c076dbe9f558c11c752" },
    { "path": "print/models/price-list/settings.json", "sha256": "fd61a03af4f77d870fc21e05e7e80678095c92d808cfb3b5c279ee04c74aca13" },
    { "path": "print/models/price-list/main.liquid", "sha256": "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3" }
  ]
}
```

Le manifeste du paquet liste `print` dans `modules` (partie 1 §1.1).

### 2.3 Chemins, ressources et réseau

Tout chemin de `print/manifest.json`, des réglages et des gabarits est relatif à `print/`, NE DOIT PAS commencer par `/` et NE DOIT PAS contenir `..` (comme la partie 1 §1.1 le dit pour le paquet). Un document fabriqué à partir de `print/` NE DOIT PAS charger une ressource de l'extérieur du paquet : aucune adresse `http:`, `https:`, `ftp:`, `file:` ni relative au protocole (`//`) dans `src`, dans `<link rel="stylesheet">`, dans `url()` ou `@import` d'un style, dans une police, dans un script, et aucun `fetch` ni `XMLHttpRequest` vers une telle adresse (règle P2). Les adresses `data:` d'images et de polices sont permises. Un lien hypertexte (`<a href="https://example.org">`) n'est pas une ressource et PEUT pointer dehors ; le moteur ne le suit pas.

**Scripts et réseau.** Une page PEUT porter un script (un élément `script`, un attribut d'événement `on…`, une bibliothèque de `libs`), comme en 0.2. Les adresses écrites dans les fichiers ne disent pas ce qu'un script demandera ; le moteur de rendu DOIT donc couper le réseau pendant le rendu, pour faire le PDF et pour le contrôler : aucun nom n'est résolu et aucune connexion n'est ouverte, vers une autre machine comme vers celle-ci (`localhost`), par quelque moyen que ce soit (une requête, une WebSocket, WebRTC). Il DOIT aussi refuser de lire un fichier hors du **dossier du document** (le dossier du fichier HTML qu'il rend, avec ses sous-dossiers). Seuls passent : `data:`, `blob:`, `about:` et les fichiers du dossier du document. Une demande bloquée est une erreur visible : le moteur liste son adresse dans `resources.remote` du rapport (§13.2) et le contrôle échoue (règle P2). Un moteur de rendu dont le moteur de PDF ne peut pas couper le réseau (un serveur de conversion qui tourne ailleurs, par exemple) DOIT refuser un document qui contient un script de la page, élément `script` ou attribut d'événement `on…`, et DEVRAIT ajouter au document une politique de sécurité de contenu qui interdit les scripts et les connexions.

### 2.4 Sans `print/`

Un paquet sans `print/` peut quand même s'imprimer : un moteur PEUT proposer sa propre liste de prix de tout le tarif, un produit par page, dans l'ordre du tarif, avec les balises du §7. Un tel document n'a ni modèle ni manifeste ; il est soumis au contrôle (§13) comme tout autre.

---

## 3. Le manifeste d'impression

`print/manifest.json` décrit le module : pour qui il est fait, quels modèles il contient, quels papiers ils emploient, quels droits et bibliothèques ils demandent. C'est le seul fichier qu'un programme lit pour savoir ce que `print/` propose. Il est validé par `schemas/0.4/print-manifest.schema.json`.

### 3.1 Membres

| Membre | Obligatoire | Sens |
|---|---|---|
| `print` | oui | la version de cette partie : `"0.4"` (`"0.2"` et `"0.3"` restent acceptés, pour un module écrit pour elles) |
| `id`, `name`, `version` | oui | identité du module ; `name` est un texte par langue (partie 1 §2.3) ; `version` lui est propre et indépendante de `tariff.version` |
| `description` | non | un texte par langue |
| `defaultLocale`, `locales` | `defaultLocale` oui | les langues des textes du module (balises de langue, partie 1 §2.7) ; un texte absent dans une langue retombe sur `defaultLocale` |
| `target` | oui | `{ "tariff": id, "versions"?: intervalle, "sha256"?: empreinte }` : le tarif que le module imprime. `tariff` DOIT être le `tariff.id` du paquet (règle P7) ; `versions` est un intervalle comme `>=2026.1 <2027` (absent = toutes) ; `sha256` est l'empreinte de `tariff.json`, pour lier le module à une version exacte |
| `page` | non | le papier par défaut du module (§3.3) |
| `models` | oui | les modèles (§3.2), au moins un, une liste **explicite** : un programme ne parcourt pas les dossiers |
| `rights` | non | les droits dont le module a besoin, dans la liste fermée du §3.4 |
| `libs` | non | les bibliothèques du paquet (§12) |
| `media` | non | le chemin de l'index des médias (§9.2) |

Tout autre membre DOIT s'appeler `x-...` et est ignoré (partie 0 §4.4).

```json
{
  "print": "0.4",
  "id": "demo-shutters-print",
  "name": { "en": "Demo shutters: price list and product sheet", "fr": "Démo volets : liste de prix et fiche produit" },
  "version": "1.0.0",
  "defaultLocale": "en",
  "locales": ["en", "fr"],
  "target": { "tariff": "demo_shutters", "versions": ">=2026.1 <2027" },
  "page": { "size": "A4", "orientation": "portrait", "margin": "15mm", "formats": ["A4", "A3-landscape"] },
  "models": [
    { "id": "price-list", "label": { "en": "Price list", "fr": "Liste de prix" },
      "pattern": "price-list", "scopes": ["tariff", "range"], "default": true,
      "path": "models/price-list/", "template": "main.liquid",
      "page": { "named": { "grid": "A3-landscape" } } },
    { "id": "product-sheet", "label": { "en": "Product sheet", "fr": "Fiche produit" },
      "pattern": "product-sheet", "scopes": ["product"],
      "path": "models/product-sheet/", "pages": ["pages/sheet.md"],
      "page": { "size": "A4", "orientation": "portrait" } }
  ],
  "rights": ["tariff.read", "price.compute"],
  "libs": [
    { "id": "liquidjs", "role": "template-engine", "version": "10.31.0", "license": "MIT",
      "path": "libs/liquid.browser.min.js",
      "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08" }
  ]
}
```

### 3.2 Modèles

Un modèle est une entrée de `models` :

| Membre | Obligatoire | Sens |
|---|---|---|
| `id` | oui | un identifiant (forme de la partie 1 §2.1, `-` permis), unique dans le manifeste |
| `label` | oui | un texte par langue |
| `pattern` | non | le genre de document : `price-list`, `product-sheet`, `catalogue`, `options-list`, `dense-list`, `presentation`, ou un nom `x-`. Indicatif : il aide un programme à proposer le modèle ; il ne change rien au rendu |
| `scopes` | non | ce que le modèle sait imprimer : `tariff` (tous les produits), `range`, `product`, `options` (les options seules), `selection` (un article configuré). Le moteur passe la portée choisie aux gabarits (§5.5) |
| `default` | non | `true` pour le modèle proposé en premier ; au plus un modèle l'a |
| `path` | oui | le dossier du modèle, terminé par `/` |
| `settings` | non | le fichier de réglages, relatif à `path` ; `settings.json` par défaut (§4) |
| `template` | l'un des deux | un modèle au fil de l'eau : le gabarit principal, relatif à `path` (§6.5) |
| `pages` | l'un des deux | un modèle à pages : les pages Markdown, dans l'ordre, relatives à `path` (§6.5) |
| `page` | non | le papier du modèle (§3.3) |
| `rights` | non | les droits de ce modèle, un sous-ensemble des `rights` du module (§3.4) |
| `preview` | non | une image, relative à `path` |

Un modèle a soit `template` soit `pages`, jamais les deux.

### 3.3 Papier

`page` est un objet, dans le manifeste (pour tous les modèles) et dans un modèle (qui surcharge le membre du manifeste membre par membre) :

| Membre | Sens |
|---|---|
| `size`, `orientation` | le papier par défaut : `size` est l'un de `A0` à `A6`, `B4`, `B5`, `Letter`, `Legal`, `Tabloid` ; `orientation` est `portrait` ou `landscape`. Absent : `A4` portrait |
| `margin` | la marge des pages, une longueur CSS (`15mm` par défaut) |
| `formats` | les papiers proposés à l'utilisateur, en **jetons de papier** (§8.1) ; le papier par défaut DOIT être dans la liste, et un paramètre `paper` hors de la liste est refusé (règle P6) |
| `named` | les pages nommées (§8.3) : `{ "<nom>": "<jeton de papier>" }` |

```json
"page": { "size": "A4", "orientation": "portrait", "margin": "15mm",
          "formats": ["A4", "A3-landscape", "Letter"],
          "named": { "grid": "A3-landscape" } }
```

### 3.4 Droits

`rights` est une liste **fermée**. Le module déclare l'**union** des droits de ses modèles ; un modèle n'a que les droits qu'il déclare dans son propre `rights` (un modèle sans membre `rights` n'en a aucun), et chacun doit figurer parmi ceux du module. Un moteur DOIT refuser un gabarit qui appelle une fonction dont les droits ne sont pas tous déclarés par son modèle (règle P8) ; l'Annexe A donne les droits de chaque fonction. Il n'y a **aucun droit réseau** : un module d'impression ne peut rien charger de l'extérieur du paquet.

| Droit | Permet |
|---|---|
| `tariff.read` | lire le tarif : produits, libellés, tableaux, chemins d'options |
| `price.compute` | demander un montant au lecteur (les balises et filtres qui calculent un prix) |
| `forms.fill` | écrire des champs de formulaire dans le PDF (§11.3) |
| `pdf.script` | écrire des calculs sous forme de scripts dans le PDF (§11.3) ; indisponible en PDF/A (§11.4) |

```json
"rights": ["tariff.read", "price.compute", "forms.fill"]
```

---

## 4. Réglages de modèle et style

### 4.1 `settings.json`

Les réglages d'un modèle sont du JSON, validé par `schemas/0.4/print-settings.schema.json`. Ce sont les niveaux 1 et 2 du §1.2 : un formulaire peut les éditer.

| Membre | Sens |
|---|---|
| `id`, `name` | identité et nom des réglages (indicatif) |
| `extends` | les réglages dont ce fichier hérite (§4.2) : un chemin relatif à `print/` (donc sans `..`, §2.3) |
| `css` | feuilles de style du modèle, relatives au dossier du fichier, ajoutées après les feuilles partagées |
| `theme` | une table de variables CSS `--oqf-*` vers des valeurs (§4.3) |
| `swatches` | une table de l'identifiant d'une valeur vers une couleur CSS, pour la balise `swatch` |
| `show` | une table de noms vers des booléens : ce que le modèle montre (`cover`, `contents`, `notes`, …). Un nom absent est montré. Les noms sont ceux que les gabarits du modèle lisent dans `show` |
| `layout` | une table libre de choix de mise en page lus par les gabarits (`"thumbnails": "cards"`, `"thumbnails": "table"`) |
| `paper` | le papier par défaut du modèle comme jeton de papier (§8.1) ; le membre `page` du manifeste l'emporte |
| `footer` | `{ "left", "center", "right" }` : les trois textes du pied de page ; `{pagination}` désigne « page / pages » et est permis dans les trois textes ; dans un modèle à pages (§6.5) une page est une feuille, et le compte est celui de tout le modèle |
| `logo` | une image du paquet (§9) |
| `images` | des règles qui choisissent une image pour un produit ou une valeur (§9.3) |
| `defaultInput` | des valeurs pour les dimensions et choix dont un tableau a besoin quand une balise ne les donne pas : `{ "<produit ou *>": { "<propriété>": valeur } }` ; elles sont écrites dans `data-input` et donc rejouées |
| `format` | `{ "thousands", "euroSpace" }` : le séparateur de milliers et l'espace avant le symbole euro, qui remplacent le §7.7 |
| `options`, `optionGroups`, `presets` | ce que l'utilisateur du modèle peut changer, déclaré comme des variables (partie 5 §7) ; un moteur de rendu qui ne met pas en œuvre la partie 5 emploie les valeurs par défaut |

Tout autre membre DOIT s'appeler `x-...`.

```json
{
  "id": "classic",
  "name": "Classic price list",
  "css": ["style.css"],
  "theme": {
    "--oqf-font": "Georgia, serif",
    "--oqf-size": "9.5pt",
    "--oqf-accent-color": "#7a1f1f",
    "--oqf-grid-head-bg": "#efe9df"
  },
  "swatches": { "white": "#f1f0ea", "grey": "#8b8c8d", "oak": "#8b5a2b" },
  "show": { "cover": true, "contents": true, "notes": true },
  "paper": "A4-portrait",
  "footer": { "left": "Prix HT, en euros", "right": "{pagination}" },
  "defaultInput": { "vr_alu37": { "width": 1200, "height": 1500 } }
}
```

### 4.2 Héritage

`extends` nomme un autre fichier de réglages. Les réglages du parent sont lus d'abord ; l'enfant les surcharge : les objets sont fusionnés clé par clé, toute autre valeur (un tableau, un texte, un nombre) est remplacée en bloc. Les listes `css` s'additionnent, les feuilles du parent d'abord. La chaîne NE DOIT PAS boucler (règle P6). Un modèle est un dossier : `extends` PEUT nommer le fichier de réglages d'un autre modèle (un style de départ) pour qu'un fournisseur ne change que ce qui diffère.

```json
{ "extends": "models/classic/settings.json",
  "theme": { "--oqf-accent-color": "#0b5aa2" },
  "logo": "images/logo.svg" }
```

### 4.3 Le contrat CSS

Un document relie trois sortes de style, dans cet ordre : le style que fournit le moteur pour les classes du contrat (ci-dessous), puis les feuilles partagées du modèle (`shared/theme.css`, les feuilles de `css` des parents), puis les feuilles du modèle. Le moteur écrit les variables de `theme` dans `:root`.

**Classes.** Chaque balise de l'Annexe A écrit les classes qu'elle y liste. Les classes ci-dessous sont **stables d'une version du module à l'autre** : une feuille écrite par un fournisseur ne casse pas quand le moteur change. 

La liste ci-dessous est tout le contrat : elle est générée à partir de la mise en œuvre de référence, et un test échoue quand le moteur écrit une classe `oqf-*` qui n'y figure pas. Une classe qui ne commence pas par `oqf-` est celle de l'auteur. Les classes des modèles intégrés (`oqf-cover*`, `oqf-toc`, `oqf-pgref`, `oqf-pgtotal`, `oqf-product*`, `oqf-common`) sont écrites par les modèles qu'un moteur fournit, non par les balises.

| Classe | Élément |
|---|---|
| `oqf-page` | une page : elle commence sur une nouvelle feuille (§8.4) ; écrite par les modèles et les pages Markdown |
| `oqf-keep` | un bloc que ne coupe aucun saut de page (§8.4) |
| `oqf-only-screen` | un élément masqué à l'impression |
| `oqf-only-print` | un élément masqué à l'écran |
| `oqf-price` | tout montant marqué (§7.2) |
| `oqf-price--on-request` | un prix sur demande |
| `oqf-from` | balise `from` |
| `oqf-manual` | un montant déclaré (balise `manual`) |
| `oqf-grid` | tableau de la balise `grid` (et du filtre `matrix`) |
| `oqf-grid--matrix` | tableau du filtre `matrix` |
| `oqf-grid--large` | un tableau large (corps réduit, palier 1) |
| `oqf-grid--xl` | un tableau large (corps réduit, palier 2) |
| `oqf-grid--xxl` | un tableau large (corps réduit, palier 3) |
| `oqf-grid--dense` | une grille dense (corps plus petit) |
| `oqf-grid__legend` | légende sous une grille |
| `oqf-grid-figure` | la figure qui contient une grille |
| `oqf-grid-figure--dense` | figure : grille dense |
| `oqf-grid-figure--zebra` | figure : lignes rayées |
| `oqf-grid-figure--duo` | figure : deux grilles côte à côte |
| `oqf-grid-figure__legend` | légende sous une figure |
| `oqf-grid__corner` | case de coin d'une grille |
| `oqf-grid__head` | en-tête de colonne |
| `oqf-grid__row` | en-tête de ligne |
| `oqf-grid__group` | en-tête de groupe d'une matrice |
| `oqf-grid__cell` | case de prix |
| `oqf-grid__cell--empty` | case vide |
| `oqf-grid__cell--hl` | case surlignée |
| `oqf-grid__sep-r` | filet épais à droite d'une case |
| `oqf-grid__sep-b` | filet épais sous une case |
| `oqf-grid__tint-c` | colonne teintée |
| `oqf-grid__tint-r` | ligne teintée |
| `oqf-grid__zone-<x>` | zone de couleur `a`, `b` ou `c` |
| `oqf-fr-t` | cadre : filet du haut |
| `oqf-fr-b` | cadre : filet du bas |
| `oqf-fr-l` | cadre : filet de gauche |
| `oqf-fr-r` | cadre : filet de droite |
| `oqf-legend-cells` | légende des cases (balise `legend`) |
| `oqf-legend-cells__item` | un élément de la légende |
| `oqf-legend-cells__sample` | son carré d'échantillon |
| `oqf-options` | options (balise `options`) |
| `oqf-options-group` | un groupe d'options |
| `oqf-options__note` | note sous des options |
| `oqf-option` | une option |
| `oqf-option__label` | son libellé |
| `oqf-option__price` | son prix |
| `oqf-option__included` | le texte « inclus » |
| `oqf-option__form` | phrase générée à partir de la forme de prix (§7.6) |
| `oqf-example` | exemple chiffré (balise `example`) |
| `oqf-example__title` | son titre |
| `oqf-example__lines` | son tableau de lignes |
| `oqf-example__component` | une ligne de composant |
| `oqf-example__total` | sa ligne de total |
| `oqf-example__eco` | sa ligne d'éco-taxe |
| `oqf-explain` | explication (balise `explain`) |
| `oqf-image` | image |
| `oqf-image--missing` | image manquante (§9.3) |
| `oqf-swatch` | nuancier (balise `swatch`) |
| `oqf-swatch__cell` | une case |
| `oqf-swatch__dot` | sa pastille de couleur |
| `oqf-swatch__dot--neutral` | la pastille neutre |
| `oqf-swatch__label` | son libellé |
| `oqf-banner` | bandeau |
| `oqf-banner--<x>` | couleur du bandeau |
| `oqf-dot` | pastille |
| `oqf-dot--<x>` | couleur de la pastille |
| `oqf-new` | marque « nouveau » |
| `oqf-noteref` | renvoi de note |
| `oqf-star` | étoile |
| `oqf-arrow` | flèche |
| `oqf-qr` | QR code (balise `qrcode`) |
| `oqf-callout` | un bloc `:::` |
| `oqf-callout--<x>` | son nom |
| `oqf-callout__title` | son titre |
| `oqf-columns-md` | colonnes de `::: columns` |
| `oqf-error` | une erreur visible (§5.6) |
| `oqf-error--inline` | une erreur dans une ligne de texte |
| `oqf-field` | champ de formulaire (balise `field`) |
| `oqf-anchor` | l'ancre qui devient le champ dans le PDF (§11.3) |
| `oqf-cover` | couverture des modèles intégrés |
| `oqf-cover__logo` | son logo |
| `oqf-cover__title` | son titre |
| `oqf-cover__sub` | son sous-titre |
| `oqf-toc` | sommaire |
| `oqf-pgref` | numéro de page écrit par la seconde passe |
| `oqf-pgtotal` | total de pages écrit par la seconde passe |
| `oqf-product` | une section produit des modèles intégrés |
| `oqf-product__title` | son titre |
| `oqf-product__range` | sa gamme |
| `oqf-common` | options communes des modèles intégrés |

**Variables.** Le moteur fournit une valeur par défaut pour chaque variable de thème ci-dessous, sans poids (`:where(:root)`) : toute règle `:root`, le thème d'abord, l'emporte. Les variables sont stables. Un modèle PEUT en définir d'autres, nommées `--<son propre préfixe>-*`.

| Variable | Usage | Alias français |
|---|---|---|
| `--oqf-font`, `--oqf-size`, `--oqf-small-size`, `--oqf-grid-size`, `--oqf-title-size`, `--oqf-footer-size`, `--oqf-line-height` | polices et tailles | `--oqf-police`, `--oqf-taille`, `--oqf-taille-petit`, `--oqf-taille-grille`, `--oqf-taille-titre`, `--oqf-taille-pied`, `--oqf-interligne` |
| `--oqf-text-color`, `--oqf-accent-color`, `--oqf-title-color`, `--oqf-footer-color` | couleurs | `--oqf-couleur-texte`, `--oqf-couleur-accent`, `--oqf-couleur-titre`, `--oqf-couleur-pied` |
| `--oqf-title-weight`, `--oqf-title-rule` | titres | `--oqf-titre-poids`, `--oqf-filet-titre` |
| `--oqf-margin-top`, `--oqf-margin-right`, `--oqf-margin-bottom`, `--oqf-margin-left`, `--oqf-footer-left`, `--oqf-footer-right`, `--oqf-footer-bottom`, `--oqf-gap` | page et espacements | `--oqf-marge-haut`, `--oqf-marge-droite`, `--oqf-marge-bas`, `--oqf-marge-gauche`, `--oqf-pied-gauche`, `--oqf-pied-droite`, `--oqf-pied-bas`, `--oqf-gap` |
| `--oqf-grid-rule`, `--oqf-grid-head-bg`, `--oqf-grid-empty`, `--oqf-zone-a`, `--oqf-zone-b`, `--oqf-zone-c` | tableaux et zones de couleur | `--oqf-grille-filet`, `--oqf-grille-fond-entete`, `--oqf-grille-vide`, `--oqf-zone-a`, `--oqf-zone-b`, `--oqf-zone-c` |

Un moteur accepte les alias français comme noms des mêmes variables.

Deux variables sont écrites en ligne par le moteur, sur un élément, et ne sont pas des variables de thème : `--oqf-tint` (la teinte d'une colonne ou d'une ligne d'une grille) et `--oqf-columns` (le nombre de colonnes d'une liste de nuances).

```css
/* style.css d'un modèle : seulement les classes et variables du contrat */
.oqf-grid th { text-transform: uppercase; letter-spacing: .04em; }
.oqf-price { font-variant-numeric: tabular-nums; }
.oqf-callout--note { border-left: 3pt solid var(--oqf-accent-color); padding-left: 6pt; }
```

### 4.4 Couleurs des valeurs

`swatches` (§4.1) donne la couleur d'une valeur par son identifiant (`"grey": "#8b8c8d"`). Une valeur qui n'y figure pas prend le membre `color` ou `hex` de la valeur dans le tarif quand il existe ; sinon la balise `swatch` écrit un point neutre, et ce point n'est pas compté comme une image manquante.

---

## 5. Gabarits

### 5.1 Le langage

Un gabarit s'écrit en **LiquidJS** (l'implémentation JavaScript du langage Liquid, version 10), restreint comme suit pour qu'un gabarit puisse s'exécuter n'importe où, même sur un document écrit par quelqu'un d'autre :

- **permis** : l'affichage `{{ ... }}` ; les balises `assign`, `capture`, `if`, `elsif`, `else`, `unless`, `case`, `when`, `for`, `break`, `continue`, `comment`, `raw`, `cycle`, `layout`, `block`, `render`, et les balises de l'Annexe A ; les filtres standard de Liquid ; les filtres de l'Annexe A.
- **interdit** : `include` (il partage les variables de l'appelant ; employer `render`), `increment`, `decrement`, `echo` et `liquid`, chacun remplacé par une erreur visible `tag-not-allowed`, `{% layout none %}` hors du mécanisme de mise en page, toute balise qui lit un fichier par un nom calculé, et tout moyen d'exécuter un script depuis un gabarit.
- **limites** : un moteur DOIT borner le temps d'un gabarit (au moins 30 secondes est recommandé comme limite), la mémoire, le nombre de tours de boucle et la profondeur de `render` (la mise en œuvre de référence s'arrête à 24 niveaux ; un moteur DOIT en permettre au moins 16), et DOIT arrêter un gabarit qui dépasse par une erreur (§5.6).

Une balise a des paramètres écrits `nom: valeur`, séparés par des virgules ; une valeur est une expression Liquid. Un paramètre écrit sans nom se lit comme le premier paramètre dans l'ordre de l'Annexe A (`{% option "vr_alu37.operation.radio" %}`). Une balise ou un filtre a un alias français (Annexe A) ; un modèle PEUT employer l'un ou l'autre nom, et un moteur DOIT accepter les deux. Les noms de paramètres ont aussi des alias français (`largeur` pour `width`).

```liquid
{% assign p = "vr_alu37" | product %}
<h2>{{ p.label }}</h2>
{% if "vr_alu37.operation.radio" | exists %}
  <p>{% option "vr_alu37.operation.radio", width: 1200, height: 1500 %}</p>
{% endif %}
```

### 5.2 Mises en page et blocs

`layout` et `block` fonctionnent comme `extends` et `block` en Twig. Une **mise en page** est un gabarit à blocs ; un gabarit enfant dit `{% layout "nom" %}` et remplit les blocs.

`shared/layouts/flow.liquid` :

```liquid
<!doctype html>
<html lang="{{ lang }}">
<head><meta charset="utf-8"><title>{{ tariff.label }}</title></head>
<body class="oqf-flow">
{% block body %}{% endblock %}
</body>
</html>
```

`models/price-list/main.liquid` :

```liquid
{% layout "layouts/flow" %}
{% block body %}
  <section class="oqf-page"><h1>{{ tariff.label }}</h1></section>
{% endblock %}
```

Une mise en page PEUT elle-même employer `layout` (une chaîne), et PEUT donner un contenu par défaut dans un `block`.

![Mises en page, blocs et render](../assets/layout-block-render.fr.svg)

### 5.3 Blocs et composants à paramètres

`render` inclut un autre gabarit et lui passe des **valeurs** ; le gabarit inclus ne voit que ces valeurs et les variables globales du §5.5. C'est l'`include ... with` de Twig.

`shared/components/product-card.liquid` :

```liquid
{% comment %} parameters: product, caption {% endcomment %}
<div class="product-card oqf-keep">
  <h3>{{ product | label }}</h3>
  <p>{% from product: product %}</p>
  {% if caption %}<p class="caption">{{ caption }}</p>{% endif %}
</div>
```

```liquid
{% render "components/product-card", product: "vr_alu37", caption: "Notre meilleure vente" %}
```

### 5.4 Où l'on cherche les gabarits

Un nom donné à `layout` ou à `render` est cherché, dans cet ordre, dans : le dossier du modèle et les dossiers des modèles qu'il étend (§4.2) ; `shared/` ; et nulle part ailleurs. Un gabarit du paquet se trouve toujours dans le paquet : un moteur NE DOIT PAS fournir un gabarit de son cru sous un nom que le paquet peut employer (un paquet s'imprime pareil sur tous les moteurs). L'extension `.liquid` est ajoutée quand le nom n'en a pas. Un nom avec `..`, un chemin absolu ou un schéma est refusé.

### 5.5 Ce que reçoit un gabarit

| Variable | Contenu |
|---|---|
| `tariff` | le tarif, comme objet **sans prix** : `id`, `version`, `label`, `supplier`, `ranges` (les gammes qui portent des produits, à tous les niveaux du tarif, dans son ordre : chacune `id`, `label`, `products`), `products` (chacun `id`, `code`, `label`, `technical_label`, `price_kind` parmi `grid`, `branches`, `formula`, `has_grid`, `tables`, `width` et `height` sous la forme `{ min, max }`, `options`, `own_options`, `color`, `base`, `range`), `common` (propriétés dont les valeurs et les prix sont les mêmes dans au moins trois produits : `id`, `label`, `product`, `count`) |
| `lang`, `market`, `tax` | la langue du document, le marché, `excl` ou `incl` (TVA affichée) |
| `paper` | le jeton de papier du document (§8.1), et ses parties `paper.size`, `paper.orientation`, `paper.css` |
| `model`, `scope`, `range`, `product`, `market`, `tax` | le modèle, la portée et ce qui est choisi (`market`, `tax` : le marché et `excl` ou `incl`) ; `selection` pour la portée `selection`. Un moteur en ligne de commande les reçoit par des options comme `--scope`, `--product`, `--range`, `--market`, `--tax` et `--selection` (informatif) |
| `settings` | les réglages fusionnés du modèle (§4) |
| `theme`, `show`, `footer`, `logo`, `format` | les membres des réglages du même nom |
| `page`, `meta` | dans une page Markdown, son en-tête (§6.1) |
| `data` | les fichiers `print/data/*.json` et `<modèle>/data/*.json`, par nom de fichier sans extension (`data.spec` pour `spec.json`) ; un fichier du modèle l'emporte sur le fichier de `print/` du même nom, et le repli de langue du §6.6 s'applique. C'est ce qu'on donne à `matrix`, `cell` et `price_text` (`{{ data.spec \| matrix }}`). Ce ne sont jamais des prix du tarif : les montants que `cell` et `price_text` écrivent sont déclarés (§7.5) |
| `report` | le rapport en cours de remplissage (§13.2) : un gabarit PEUT lire `report.errors` |
| `options` | la valeur de chaque option que le modèle déclare (partie 5 §7) : celle de l'édition, sinon son défaut |
| `brand`, `company`, `source` | qui signe le document, et d'où il vient (partie 5 §9.2) ; sans édition, `brand.supplier` est vrai, `brand.dealer` faux et `company` vide |

L'objet `tariff` ne porte aucun montant : un gabarit n'obtient de montants que par les balises et filtres du §7.

### 5.6 Erreurs

Une erreur (un produit inconnu, une dimension que le tableau ne contient pas, un chemin qui n'existe pas, un droit manquant, une limite dépassée) DOIT être **visible** dans le document (les codes sont de la forme `<genre>-<problème>`, par exemple `product-unknown` et `article-unknown`), sous la forme d'un élément `<span class="oqf-error" role="alert" data-oqf-error="CODE">…</span>` (ou d'un bloc), et **comptée** dans le rapport (§13.2). Un moteur PEUT arrêter la sortie à la première erreur ; il NE DOIT jamais écrire un montant inventé à sa place.

```html
<span class="oqf-error" role="alert" data-oqf-error="product-unknown"><strong>Erreur OQF</strong> produit inconnu « vr_alu99 » (vouliez-vous dire « vr_alu37 » ?)</span>
```

---

## 6. Pages Markdown

### 6.1 Une page et son en-tête

Une page Markdown est un fichier texte avec un **en-tête** : des lignes `clé: valeur` entre deux lignes `---`, puis du Markdown (CommonMark). Les clés connues du moteur sont :

| Clé | Sens |
|---|---|
| `layout` | une mise en page de page (§6.4) qui enveloppe la page |
| `title` | le titre de la page |
| `page` | le nom d'une page nommée (§8.3), ou un jeton de papier (§8.1) : le format de cette page |
| `paper` | le papier de ce document (§8.2) |
| `id`, `class` | l'identifiant et la classe de l'élément de page |

Toute autre clé est passée au gabarit sous `page.<clé>`.

```markdown
---
layout: table-and-photo
title: Volet roulant Alu 37
page: grid
---
# Volet roulant Alu 37

À partir de {price vr_alu37.base min}.

[grid vr_alu37 widths=800-1600 heights=1000-1500]

::: note À savoir
Le prix se lit dans la grille selon la hauteur et la largeur.
:::
```

### 6.2 La chaîne de traitement

Un moteur fait d'une page Markdown du HTML dans cet ordre, pour que rien dans le texte ne puisse devenir un montant que le lecteur n'a pas donné :

1. l'en-tête est lu ;
2. la syntaxe courte (§6.3) est traduite en balises de gabarit ;
3. le résultat est exécuté comme un gabarit (§5), avec les variables du §5.5 et `page` ; le HTML écrit par les balises est **mis de côté** sous des jetons ;
4. le texte passe dans le moteur Markdown, HTML brut permis ;
5. les jetons sont remis en place.

Une erreur dans la syntaxe courte ou dans une balise donne un élément d'erreur visible (§5.6), jamais un nombre faux.

### 6.3 Syntaxe courte

La syntaxe courte est une écriture plus brève des balises et de quelques blocs, pour des auteurs qui ne sont pas développeurs. Elle est traduite en balises (§6.2, étape 2) ; un modèle peut mêler les deux.

**Blocs `[nom valeurs]`.** Un nom entre crochets qui est une balise de l'Annexe A (ou son alias français) est un appel à cette balise. Les valeurs sont `clé=valeur` (une valeur avec des espaces est entre guillemets) ou sans nom ; les valeurs sans nom se lisent dans l'ordre de la colonne « court » de l'Annexe A (pour `grid` et `options` : le produit, puis un choix). Un `-` dans une clé se lit `_`.

```markdown
[grid vr_alu37 widths=800-1600 dividers=auto]
[options vr_alu37 operation columns=2]
[example vr_alu37 width=2300 height=2100 operation=radio]
[swatch slat_color product=vr_alu37]
[image media/window.svg width=40 caption="Une fenêtre"]
[banner "NOTE" color=turquoise]
[legend] [new] [arrow] [dot pink] [noteref 1] [star 2]
```

Le nom d'un bloc qui n'est pas une balise mais une **mise en page de page** (§6.4) est un appel à `render` de cette mise en page ; `[grid ...]` reçoit de lui-même des valeurs par défaut adaptées au Markdown : `dividers: "auto"` et `zebra: true`. Un nom proche d'un nom connu (une lettre fausse) est une erreur visible, non du texte ; tout autre texte entre crochets reste du texte. Un lien `[texte](url)` est un lien.

**Prix `{price …}`.** Un prix dans une phrase :

| Écrit | Traduit en |
|---|---|
| `{price vr_alu37.base}` | `{% price product: "vr_alu37", price: "base" %}` : le prix de base |
| `{price vr_alu37.base w1200 h1500}` | `{% price product: "vr_alu37", width: 1200, height: 1500, price: "base" %}` |
| `{price vr_alu37.base min}` | `{% from product: "vr_alu37", text: "" %}` : le plus petit prix d’un article, sans texte devant |
| `{price vr_alu37.base grey}` | le produit avec la valeur `grey` de la propriété qui l'a |
| `{price vr_alu37.operation.radio w1200 h1500}` | `{% option "vr_alu37.operation.radio", display: "price", width: 1200, height: 1500 %}` |
| `{price vr_alu37.operation.radio w1200 h1500 \| + whole}` | la même, avec les réglages après `\|` : `+` écrit le signe, `unit` l'unité, `whole` sans centimes, `bare` le nombre sans le symbole |
| `{price vr_alu37.operation.radio w1200 h1500 \| + whole bare unit}` | les réglages se combinent : ici un signe, pas de centimes (arrondi à l'unité, demi vers le haut) et le nombre sans le symbole ; `bare` l'emporte sur `unit` quand les deux sont donnés |

Un nom court pour un chemin PEUT être déclaré dans `variables.json` du dossier du modèle (`{ "radio": "vr_alu37.operation.radio" }`), puis employé comme `{price radio}`.

**Blocs `:::`.** Une ligne `::: nom Titre`, du texte, une ligne `:::` forment un bloc coloré : `<div class="oqf-callout oqf-callout--nom"><p class="oqf-callout__title">Titre</p>…</div>`. Noms courants : `note`, `warning`, `tip` ; le modèle les style. `::: columns` coupe le texte en colonnes à chaque ligne `|||` et écrit `<div class="oqf-columns-md"><div>…</div><div>…</div></div>`. `==texte==` est surligné (`<mark>`). L'alias français de `note` est `encadré`.

```markdown
::: warning Indisponible
Indisponible avec la motorisation solaire.
:::

::: columns
Première colonne.
|||
Seconde colonne.
:::
```

### 6.4 Mises en page de page en une ligne

Une **mise en page de page** est un gabarit de `shared/layouts/` (ou du modèle) qui dispose des parties d'une page : un tableau à côté d'une photo, deux colonnes. On l'appelle dans une page par son nom comme un bloc court, ou par `{% render "layouts/table-and-photo", product: "vr_alu37", photo: "media/window.svg" %}`. Le gabarit déclare dans un commentaire l'ordre de ses valeurs sans nom :

```liquid
{% comment %} order: product, choice
  parameters: product, choice, photo, side (left|right, default right), photo_width (default 55mm) {% endcomment %}
```

et la page écrit `[table-and-photo vr_alu37 photo=media/window.svg side=left]`. Une clé d'en-tête `layout: table-and-photo` enveloppe au contraire toute la page. Les mises en page de départ (`table-and-photo`, `two-columns`, `photo`, `product-page`) sont publiées avec les modèles de départ (§14).

### 6.5 Mode au fil de l'eau et mode à pages

Un modèle avec `template` est un **modèle au fil de l'eau** : son gabarit principal écrit un seul document HTML, qui coule sur autant de feuilles qu'il faut ; les éléments `oqf-page` forcent une nouvelle feuille. Un modèle avec `pages` est un **modèle à pages** : chaque page Markdown est rendue en son propre HTML, avec son propre papier (§8.2) ; le moteur les réunit en un seul document. Une page dont le papier diffère de la précédente ouvre une nouvelle série ; un moteur qui fait un PDF PEUT convertir chaque série à part et fusionner les PDF (§8.3).

### 6.6 Variantes par langue

`print/locales/<tag>/` (une balise de langue de la partie 1 §2.7) PEUT contenir les mêmes chemins que `print/` : pages Markdown, textes, autres fichiers du modèle. Pour lire un chemin pour la langue `L` du document, un moteur prend, dans cet ordre : le fichier `print/locales/L/<chemin>` ; puis le même fichier pour chaque langue de la chaîne de repli de `L` (partie 1 §2.3 : `fr-BE`, puis `fr`, puis la langue par défaut `defaultLocale`) ; puis le fichier de base `print/<chemin>`. Le premier qui existe est employé. Tout fichier de `locales/` est un fichier du paquet, avec son empreinte comme les autres (§2.2).

```
print/models/sheet/pages/sheet.md             base (toute langue)
print/locales/fr/models/sheet/pages/sheet.md  variante française
print/locales/fr-BE/models/sheet/pages/sheet.md  variante du français de Belgique
```

Un document en `fr-BE` lit le troisième fichier ; en `fr-CA` le deuxième (`fr-CA`, puis `fr`) ; en `de` le premier, si ni `de` ni la langue par défaut n'ont de variante. Les pages gardent la même syntaxe courte et les mêmes balises ; seul le texte change, et chaque montant reste demandé au lecteur.

---

## 7. Balises de prix et montants

### 7.1 La règle

Une **balise de prix** est une balise ou un filtre de l'Annexe A qui écrit un montant du tarif. `price`, `from`, `option`, `options`, `swatch`, `grid`, `matrix`, `example`, `amount`, `minimum` et `surcharge` **interrogent un lecteur de la partie 1** (une évaluation du tarif, partie 1 §11) et écrivent ce que le lecteur répond. Un moteur DOIT obtenir chaque tel montant d'un lecteur et NE DOIT PAS calculer un montant lui-même, à deux exceptions près : le choix du plus petit de montants que le lecteur a déjà donnés (« à partir de », `minimum`), et la somme de lignes de prix que le lecteur a données (le prix de base, §7.3.1), avec la différence qu’est un supplément (§7.2). `cell` et `price_text` n'interrogent pas le lecteur : ils lisent un fichier de données (§5.5), et les montants qu'ils écrivent sont déclarés (§7.5). `explain` écrit des phrases à partir de la forme de prix du tarif et ne demande aucun montant (§7.6).

Une balise qui écrit un montant le marque (§7.2). Un document NE DOIT PAS contenir de montant que ni une balise n'a marqué ni un `manual` n'a déclaré (règle P9).

### 7.2 Le contrat de marquage

Tout montant écrit par une balise est un élément de classe `oqf-price` portant ces attributs :

| Attribut | Contenu |
|---|---|
| `data-amount` | le montant exact, une chaîne décimale telle que le lecteur l'écrit (`"199.00"`), jamais mise en forme |
| `data-product` | l'identifiant du produit évalué |
| `data-input` | un objet JSON : les valeurs données à l'évaluation (les dimensions et les choix que la balise a donnés, non les défauts du tarif). Dans une cellule de grille, le tableau porte les choix fixes (`data-input`) et la cellule porte `data-x` et `data-y` ; dans une cellule de matrice, `data-input` contient toutes les valeurs |
| `data-line` | l’identifiant de la ligne de prix dont c’est le montant (`base`, `operation`, …) ; absent = le total unitaire (partie 1 §12). `from` et `minimum` marquent le **total unitaire** et ne portent pas de `data-line` ; les cases de `matrix` portent `data-line="base"` ; les cases de `grid` et un `price` du prix de base sont le **prix de base** (§7.3.1) et ne portent pas de `data-line` |
| `data-versus` | sur un supplément qui est la différence de deux totaux unitaires : l’entrée de comparaison ; le contrôle évalue les deux et soustrait |
| `data-versus-line` | avec `data-versus` : l’identifiant de la ligne que l’entrée de comparaison a pour la même propriété ; son montant est rajouté, pour que le supplément compte à partir du prix de base |
| `data-part` | `base` sur un `price` du prix de base seul |
| `data-includes` | sur un prix de base ou une grille : les choix donnés par l’auteur que les montants comprennent |
| `data-with` | sur une case de grille : les choix ajoutés parce que les choix par défaut ne permettent pas de faire l’article |
| `data-price` | `total` sur une grille dont les cases sont des totaux unitaires |
| `data-component` | sur la ligne d'un composant : l'identifiant du composant ; le contrôle rejoue le total unitaire de cette instance |
| `data-oqf` | le nom de la balise qui l'a écrit |
| `data-x` | case de grille : valeur sur le premier axe |
| `data-y` | case de grille : valeur sur le second axe |
| `data-row` | case de grille : valeur de l'axe des lignes |
| `data-column` | case de grille : valeur de l'axe des colonnes |
| `data-axes` | les axes d'un tableau ou d'une case, séparés par des virgules |
| `data-axis-x` | la propriété de l'axe x |
| `data-axis-y` | la propriété de l'axe y |
| `data-axis-row` | la propriété des lignes |
| `data-axis-column` | la propriété des colonnes |
| `data-via` | comment le montant a été produit (`filter`) |
| `data-oqf-function` | sur une erreur : la fonction qui a échoué |
| `data-oqf-error` | sur une erreur : son code (§5.6) |
| `data-property` | la propriété d'un nuancier |
| `data-value` | la valeur d'une case de nuancier |
| `data-oqf-field` | un champ de formulaire (§11.3) |
| `data-oqf-calc` | son calcul |
| `data-oqf-toc` | le sommaire à compléter |
| `data-oqf-token` | interne : un substitut qui n'atteint jamais la sortie |
| `data-page` | une page nommée (§8.3) |

Un nombre qui n'est pas un prix, comme une dimension, ne porte aucune marque. Un prix sur demande porte `oqf-price--on-request`, pas de `data-amount`, et le texte du message `price-on-request`.

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37"
      data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00">388,00 €</span>
```

Un moteur DOIT écrire de quoi **redemander** : le contrôle (§13.1) évalue `data-product` avec `data-input` et compare le montant de la ligne `data-line` (ou le total unitaire) à `data-amount`, au centime. Avec `data-versus` il évalue les deux entrées et compare la différence ; avec `data-component` il rejoue le total unitaire de l'instance du composant.

### 7.3 Les balises

| Balise | Imprime |
|---|---|
| `price` | le prix d'un produit pour des dimensions et des choix |
| `from` | « à partir de » et le plus petit prix d’un article d’un produit |
| `option` | une option : son libellé et sa plus-value |
| `options` | le tableau des valeurs d'une propriété, avec leurs plus-values |
| `grid` | la grille de prix de base d'un produit, ou une tranche |
| `matrix` (filtre) | un tableau fait d'une ou plusieurs grilles, avec une sélection de lignes et de colonnes |
| `example` | un exemple chiffré : lignes et total, évalués par le lecteur |
| `explain` | les phrases qui expliquent un prix (§7.6) |
| `swatch` | des pastilles de couleur pour les valeurs d'un choix, avec plus-values |

Les paramètres de chaque balise, et le HTML qu'elle écrit, sont dans l'Annexe A. Une cellule de grille que le tarif ne donne pas (`null`, une combinaison impossible) est écrite vide avec la classe `oqf-grid__cell--empty` et sans `data-amount` ; ce n'est pas une erreur.

```liquid
{% price product: "vr_alu37", width: 1200, height: 1500, options: "operation=radio" %}
{% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500", highlight: "1200x1500" %}
{% options product: "vr_alu37", property: "operation", width: 1200, height: 1500 %}
```

#### 7.3.1 Prix de base, options et suppléments

Un document NE DOIT PAS laisser un prix comprendre une option sans le dire, ni appeler « inclus » une valeur payante ou qui ne s’applique pas.

- **Prix de base.** Le prix de base d’une évaluation est la somme de ses lignes de genre `base`, plus les lignes des choix que l’auteur du gabarit a donnés. Un choix fait par défaut n’y est pas, ni un composant, ni une ligne de taxe.
- **Grilles.** Une case de `grid` imprime le prix de base, et le document dit à côté de la grille ce qui s’y ajoute. Quand les choix par défaut ne permettent pas de faire l’article à ces dimensions (un défaut qui n’y est pas permis, un choix obligatoire sans valeur), le moteur redemande au lecteur avec des choix qui le permettent, et imprime le prix de base de cet article. Une case n’est vide **que** si aucun choix ne permet de faire l’article à ces dimensions. L’auteur qui veut le total unitaire le demande (`price: "total"`), et le document dit ce qu’il comprend.
- **Suppléments.** Un supplément se compte à partir du prix de base, pas de la configuration par défaut : une valeur gratuite est « incluse » même quand la valeur par défaut est payante. Une valeur qui ne s’applique pas dans la configuration affichée n’est jamais « incluse » : son prix est écrit avec sa condition, ou le document dit qu’il dépend des dimensions ou d’un autre choix. Une valeur limitée à certaines dimensions ou certains choix, ou montée d’office pour certains, porte une mention. Quand aucun supplément unique ne peut être donné (une formule d’un produit à dimensions que la balise ne donne pas, ou d’une configuration qu’elle ne précise pas ; un choix qui fait passer le prix de base d’un plus petit prix à un autre), la valeur est écrite « article à partir de » suivi du plus petit prix d’un article qui l’a, jamais une phrase à la place d’un prix. Un montant négatif (une moins-value vendue comme article) est écrit seul, sans « à partir de ». Une valeur sans prix propre qui est à la fois la moins chère et sans effet sur l’article de référence reste « incluse ».
- **Plus petit prix.** `from` et `minimum` impriment le plus petit total unitaire d’un article fabricable, sur les dimensions des tableaux, les valeurs des choix, les composants et les autres nombres, jusqu’aux limites que le tarif leur fixe (un choix permis seulement à partir de 1350 mm se chiffre à 1350 mm, pas à la largeur par défaut). L’élément porte dans `data-input` la saisie de cet article (par exemple `{"width":800,"height":1000,"trim":"essential"}`), pour que le contrôle puisse la rejouer. Un moteur qui ne peut pas le trouver de façon sûre dans un temps raisonnable DOIT lever une erreur (§5.6) et NE DOIT PAS imprimer un prix qui n’est peut-être pas le plus petit.

### 7.4 Montants déclarés

Un nombre que le tarif ne calcule pas (des frais imprimés dans une note, un prix que le fournisseur donne en couverture) PEUT être écrit à la main **seulement** avec la balise `manual` : `{% manual "160 € HT" %}` écrit `<span class="oqf-manual" data-oqf="manual">…</span>`. Le contrôle ne le rejoue pas et le liste dans son rapport (§13.2). Tout autre montant écrit à la main viole la règle P1 (dans les sources) et la règle P9 (dans la sortie).

### 7.5 Filtres qui donnent des montants

Un filtre qui produit un montant du lecteur (`amount`, `surcharge`, `minimum`) renvoie la **valeur décimale** (`"199.00"`), utilisable dans une comparaison ou une somme. Pour être imprimée, elle passe par un filtre de mise en forme (`euros`, `number`, `per_m2`, `per_lm`, `mm`, `m`, `percent`), qui écrit un **élément marqué** (§7.2) exactement comme une balise : `{{ "vr_alu37" | amount: width: 1200, height: 1500 | euros }}` donne `<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500}' data-amount="199.00" data-via="filter">199,00 €</span>`. Une valeur décimale imprimée sans filtre de mise en forme n'est pas marquée, donc pas rejouée : un gabarit NE DEVRAIT PAS l'imprimer ; un nombre tapé à la main puis mis en forme (`{{ 160 | euros }}`) est un montant non marqué (règle P9). `matrix` marque chaque case qu'il imprime. `cell` et `price_text` lisent des tables du paquet sans interroger le lecteur (ni produit ni saisie) : `cell` imprime une valeur brute de table, et `price_text` enveloppe un montant en devise dans un élément déclaré `<span class="oqf-manual">`, que le contrôle liste sans pouvoir le rejouer. Ainsi tout montant du lecteur imprimé reste rejouable, et tout autre montant est déclaré.

Les seuls textes que la règle P9 ne regarde pas sont ceux que le lecteur génère lui-même pour expliquer un prix : les éléments de classe `oqf-explain` (§7.6) et `oqf-option__form` (la phrase sur la forme de prix d'une option). Les montants qu'ils contiennent sont ceux du tarif, écrits par le lecteur, et ne sont pas rejoués. Un moteur DOIT compter dans `filters.amounts` de son rapport (§13.2) les montants écrits par des filtres.

### 7.6 Phrases générées à partir des formes de prix

La balise `explain` et le filtre du même nom écrivent une phrase à partir de la **forme de prix** du tarif (partie 1 §9.2) ; ils n'inventent pas. Quand la forme ne peut pas se dire en une phrase, ils renvoient à un exemple. Les montants d'une phrase s'écrivent selon le §7.7. Les phrases, en anglais et en français :

| Price form | Sentence |
|---|---|
| a grid, `lookup: "ceil"` | The price is read in a table by *axis 1* and *axis 2*. A dimension between two values of the table takes the higher one. |
| a grid, `lookup: "floor"` | … takes the lower one. |
| a grid, exact lookup | … A dimension must be one of the values of the table. |
| `rate` with `quantityStep`, `minQuantity` | *R* € per *unit*, quantity rounded up to the next *step* *unit*, minimum charged *min* *unit*. |
| `percent` of `base` | *P* % of the base price. |
| `percent` of other lines | *P* % of the amount of "*label of the line*". |
| `minAmount` | Minimum charged: *M*. |
| `amount` constant | Fixed amount: *A*. |
| `onRequest` | On request. |
| an expression | Calculated by a formula: see the example. |

| Forme de prix | Phrase |
|---|---|
| une grille, `lookup: "ceil"` | Le prix se lit dans un tableau selon *axe 1* et *axe 2*. Une dimension comprise entre deux valeurs du tableau prend la valeur supérieure. |
| une grille, `lookup: "floor"` | … prend la valeur inférieure. |
| une grille, recherche exacte | … Une dimension doit être une des valeurs du tableau. |
| `rate` avec `quantityStep`, `minQuantity` | *R* € le *unité*, quantité arrondie au *pas* *unité* supérieur, minimum facturé *min* *unité*. |
| `percent` de `base` | *P* % du prix de base. |
| `percent` d'autres lignes | *P* % du montant de « *libellé de la ligne* ». |
| `minAmount` | Minimum facturé : *M*. |
| `amount` constant | Montant fixe : *A*. |
| `onRequest` | Sur demande. |
| une expression | Calculé par une formule : voir l'exemple. |

Les axes sont nommés par le libellé de la propriété du même identifiant que l'axe (`Hauteur`, `Largeur`) ; un code d'unité (partie 1 §2.5) s'écrit par son signe (`MTK` en `m²`, `MTR` en `m`).

La **disponibilité** d'une option (partie 1 §5 et §10) ne s'écrit en phrase que pour les cas simples (`allowedWhen: width <= 3250` en « Jusqu'à 3,25 m de large »). Quand la condition est trop complexe pour une phrase, un moteur NE DOIT PAS en inventer une : il liste les valeurs avec le lecteur (il évalue la disponibilité de chaque valeur des propriétés en jeu) et imprime une **matrice** de disponibilité.

### 7.7 Nombres, monnaie et unités

Les filtres de mise en forme de l'Annexe A écrivent les nombres avec les séparateurs de la langue du document (`lang`) :

| Langue | Milliers | Décimale |
|---|---|---|
| `fr` et ses variantes | une espace fine insécable (U+202F) | `,` |
| toute autre langue | `,` | `.` |

Le symbole de la monnaie suit le nombre après une espace insécable (U+00A0) : `1,027.76 €` en anglais, `1 027,76 €` en français. `euros`, `per_m2`, `per_lm`, `mm`, `m`, `percent` écrivent les unités `€`, `€/m²`, `€/lm` (`€/ml` en français), `mm`, `m`, `%`. `settings.format` remplace le séparateur de milliers et l'espace avant le symbole. Un tarif dont la monnaie (`tariff.currency`) n'est pas `EUR` n'est pas imprimable (§16) : un validateur signale la règle P7, et un moteur de rendu DOIT refuser d'en fabriquer un document, avec ou sans `print/`.

---

## 8. Pages, papier et sauts de page

### 8.1 Jetons de papier

Un **jeton de papier** est un format, puis éventuellement `-landscape` ou `-portrait`, sans espace : `A4`, `A3-landscape`, `Letter-portrait`. Les formats sont `A0` à `A6`, `B4`, `B5`, `Letter`, `Legal` et `Tabloid`, en millimètres :

| Format | mm | Format | mm | Format | mm |
|---|---|---|---|---|---|
| A0 | 841 × 1189 | A4 | 210 × 297 | B5 | 176 × 250 |
| A1 | 594 × 841 | A5 | 148 × 210 | Letter | 216 × 279 |
| A2 | 420 × 594 | A6 | 105 × 148 | Legal | 216 × 356 |
| A3 | 297 × 420 | B4 | 250 × 353 | Tabloid | 279 × 432 |

Sans orientation, c'est portrait. Un moteur PEUT aussi accepter en ligne de commande les formes avec espace `A4 portrait` et `A3 landscape`.

### 8.2 Quel format s'applique

Pour une page, la première de ces sources qui existe décide, de la plus précise à la moins précise :

1. le format de la **page nommée** à laquelle la page appartient (§8.3) : rien ne le remplace ;
2. le paramètre `paper` choisi par l'utilisateur, qui remplace les formats situés en dessous ;
3. le `paper` de l'en-tête du document (§6.1) ;
4. le papier du modèle (`page.size` et `page.orientation`), puis du manifeste ;
5. `A4` portrait.

Le document écrit toujours son papier en CSS : `@page { size: A3 landscape; margin: … }`. **Le format se choisit dans le CSS du document, jamais dans les paramètres du moteur de PDF** (§8.6) : sans `@page size`, les moteurs impriment en Letter.

```css
@page { size: A4 portrait; margin: 15mm; }
@page grid { size: A3 landscape; margin: 12mm; }
.oqf-page[data-page="grid"] { page: grid; }
```

### 8.3 Pages nommées

`page.named` donne des noms à des formats : `"named": { "grid": "A3-landscape" }`. Un élément de page qui porte `data-page="grid"` (ou dont l'en-tête a `page: grid`) s'imprime sur ce format, quel que soit le `paper` de l'utilisateur : une grille A3 dépliable dans un document A4. Un moteur écrit une règle `@page` par nom et une règle `page:` par nom.

Un moteur qui ne mélange pas les formats dans une même passe (une page coupée, un tableau repoussé à la page suivante) n'est pas une limite de cette spécification : le moteur de rendu PEUT convertir des **séries de pages de même format** et fusionner les PDF, auquel cas il écrit lui-même les numéros de page (§8.5).

![Pages nommées et formats mélangés](../assets/named-pages.fr.svg)

### 8.4 Sauts de page

Le moteur fournit, et un modèle NE DOIT PAS retirer, ces règles :

```css
.oqf-page            { break-after: page; }
.oqf-page:last-child { break-after: auto; }          /* pas de page blanche à la fin */
.oqf-grid thead      { display: table-header-group; } /* l'en-tête se répète à chaque page */
.oqf-grid tr         { break-inside: avoid; }         /* une ligne n'est jamais coupée */
h2, h3               { break-after: avoid; }          /* un titre n'est jamais seul en bas */
.oqf-keep            { break-inside: avoid; }
p                    { orphans: 3; widows: 3; }
```

`break-before` et `break-after` avec `recto` ou `verso` se comportent comme `page` : aucune page blanche n'est insérée ; un moteur qui veut des pages en recto les ajoute lui-même. Un bloc plus haut qu'une page est coupé quand même. La colonne des en-têtes de ligne d'un tableau n'est pas répétée.

### 8.5 Numéros, sommaire et grandes grilles

- **« Page X / Y »** : les boîtes de marge CSS (`@page { @bottom-right { content: "Page " counter(page) " / " counter(pages) } }`) ; `@page :first { @bottom-right { content: none } }` l'ôte de la couverture. Le pied des réglages l'emploie (`{pagination}`).
- **Un sommaire avec numéros de page** ne peut pas compter sur `target-counter()`. Un moteur fait **deux passes** : un premier PDF ; on y lit la page de chaque cible vers laquelle le sommaire pointe (les destinations du PDF) ; la seconde passe écrit ces numéros dans le HTML. Les liens du sommaire restent actifs.
- **Une grille trop large** pour le papier est coupée sans avertissement par les moteurs. Un moteur NE DOIT PAS la laisser : il compte les montants dans le PDF (§13.1) et échoue au contrôle s'il en manque. Quatre traitements sont possibles : réduire le corps (`dense`, lisible jusqu'à environ 0,7 de la taille) ; le paysage ; une page nommée A3 paysage (§8.3) ; deux tableaux avec l'en-tête de ligne répété.

### 8.6 Moteurs de PDF

Un moteur de rendu fait le PDF avec un moteur qui met en œuvre CSS Paged Media : un Chromium sans interface, directement ou par un serveur de conversion, ou tout autre. Le moteur DOIT lire la taille et les marges dans le CSS (`preferCSSPageSize`, ou un moteur qui le fait par nature), attendre la fin du rendu (§10.1), imprimer les fonds, et imprimer le média **print** (`emulatedMediaType=print`). Il rend avec le réseau coupé (§2.3). Il NE DOIT PAS réduire silencieusement le contenu pour le faire tenir sur un autre papier. Le résultat est le même HTML sur tout moteur qui suit ces règles ; la spécification n'en nomme aucun.

**Capacités de trois moteurs testés (informatif).** Une mise en œuvre de référence imprime avec chaque moteur un document qui emploie toutes les capacités, et vérifie le PDF capacité par capacité. Les moteurs libres testés sont un Chrome ou Chromium sans interface (le choix par défaut), Gotenberg (un serveur de conversion au-dessus de Chromium) et Paged.js (une bibliothèque qui pagine dans la page, imprimée ensuite par Chrome).

| Capacité | Chrome | Gotenberg | Paged.js, puis Chrome |
|---|---|---|---|
| Formats de papier mélangés et pages nommées | oui | oui | non : toutes les pages prennent le premier format ; comblé par une série de documents fusionnés |
| Sommaire avec numéros de page | oui (deux passes) | oui (deux passes) | oui, en une passe (`target-counter`) |
| En-têtes et pieds courants (boîtes de marge) | oui | oui | oui |
| « page n / N » | oui | oui | oui |
| Longs tableaux, ligne d'en-tête répétée | oui | oui | non |
| Images | oui | oui | oui |
| Liens internes | oui | oui | oui |
| QR code (vectoriel) | oui | oui | oui |
| Champs de formulaire PDF et calculs | oui (post-traitement, le même pour tous les moteurs) | oui | oui |
| Polices (intégrées, accents et symboles extraits) | oui | oui | oui |
| Série de documents fusionnés | oui | oui | oui |

Sur la liste de prix de l'exemple showcase (546 montants, en anglais et en français), Chrome et Gotenberg ont donné 7 pages et Paged.js 8 ; les trois moteurs ont donné chaque montant dans le texte du PDF (546 sur 546). Paged.js ne vaut que pour obtenir un sommaire en une seule passe.

---

## 9. Médias et images

### 9.1 D'où viennent les images

Une image est un **fichier du paquet** : un média du tarif (`media/…`, partie 1 §2.4), ou un fichier sous `print/images/`. Le moteur copie chaque image que le document emploie à côté de la sortie, et écrit une adresse relative (`images/window.svg`). Un fichier qui n'est pas dans le paquet n'est pas une image du document.

### 9.2 L'index des médias

`print/media.json`, ou le fichier que le manifeste nomme par `media` (facultatif), permet à un modèle de demander une image par ce qu'elle montre plutôt que par son nom :

```json
{ "images": [
  { "id": "window-front", "file": "media/window.svg", "category": "product-photo",
    "range": "windows", "product": "vr_alu37", "words": ["window", "front"], "code": "VR37" },
  { "id": "round-box", "file": "media/round-box.svg", "category": "pictogram", "words": ["box"] }
] }
```

`file` est un chemin du paquet. `category` est libre (`product-photo`, `pictogram`, `dimension-drawing`, `colour-chart`, …). L'index est validé par `schemas/0.4/print-settings.schema.json#/$defs/mediaIndex`.

### 9.3 Chercher une image

`img` et `image` (Annexe A) cherchent une image dans cet ordre : un chemin du paquet ; un fichier de `print/images/` ; une entrée de l'index par `product`, par `code`, par `range` et `category`, puis par `words` (l'entrée qui partage le plus de mots). Le réglage `images` (§4.1) donne des **règles explicites** et l'emporte sur la recherche :

```json
"images": { "rules": [
  { "product": "vr_alu37", "file": "media/window.svg" },
  { "value": "vr_alu37.operation.radio", "file": "media/round-box.svg" }
] }
```

Une règle vise un `product` ou une `value` ; son `file` est cherché dans `print/images/`, puis comme chemin du paquet. Une règle qui ne résout rien est listée dans `report.images.rules_unresolved` (§13.2) et déclenche l'erreur visible `image-rule-unresolved` (§5.6).

Rien n'est deviné à partir d'une page d'un autre document. Quand rien ne correspond, le moteur écrit une image **visible** « image manquante » (`oqf-image--missing`) et la compte dans le rapport (§13.2) : il ne laisse jamais un trou et ne prend jamais une image sans rapport.

---

## 10. La fin du rendu

### 10.1 `window.oqfReady`

Une page qui construit ses pages par script DOIT mettre `window.oqfReady = true` quand **toutes les pages sont construites et les images chargées**. Un moteur attend cette valeur (`window.oqfReady === true`) avant d'imprimer. Une page construite statiquement qui porte un script la met tout de suite ; une page sans script n'a rien à mettre, et un moteur n'attend pas la valeur.

```html
<script>
  Promise.all(images.map((i) => i.decode().catch(() => {}))).then(() => { window.oqfReady = true; });
</script>
```

### 10.2 Rendu statique et rendu client

Les gabarits PEUVENT s'exécuter dans la page (rendu **client**) ou avant, dans le moteur de rendu, qui écrit alors un fichier HTML fini (rendu **statique**). Les deux DOIVENT donner le même HTML. Le rendu statique est la voie pour un moteur sans script, pour l'archivage, et pour un fichier ouvert plus tard.

---

## 11. Fonctions avancées

### 11.1 QR codes

`qrcode` (balise et filtre) écrit un QR code **vectoriel** en ligne (un `svg`), d'un côté donné en millimètres et d'un niveau de correction d'erreur `L`, `M`, `Q` ou `H`. Il demande une bibliothèque de QR dans le paquet (`libs`, rôle `qrcode`, §12) ; il n'appelle jamais un service. Le contenu est en UTF-8 ; une carte de contact (une vCard) est un contenu valide.

```liquid
{% qrcode "https://example.org/configure/vr_alu37", size: 20, ecc: "Q", label: "Ouvrir le configurateur" %}
```

### 11.2 Liens

Les liens sont actifs dans le HTML et dans le PDF : internes (`#id` : sommaire, renvois à une annexe, « voir page ») et externes (un configurateur, une page produit en ligne). Un lien externe est un lien hypertexte (§2.3), non une ressource. Le contrôle liste les liens et échoue quand un lien interne pointe vers un identifiant qui n'existe pas (§13.1).

```html
<a href="#p-vr_alu37">Volet roulant Alu 37</a> · <a href="https://example.org/configure">Configurer en ligne</a>
```

### 11.3 Champs de formulaire PDF et calculs

La balise `field` (Annexe A) écrit un `input` à l'écran et une **ancre** dans le document : un lien dont l'adresse est `oqf-field:<nom>`. Une fois le PDF fait, une étape de post-traitement lit la position de chaque ancre dans le PDF, la retire et met à sa place un vrai champ de formulaire PDF (texte, zone, liste, case à cocher, groupe de boutons radio) avec le nom, la valeur initiale et les options de la balise. Rien n'est envoyé nulle part : le formulaire est rempli et enregistré dans le PDF.

Un champ PEUT porter un **calcul** `calc` : une expression sur les noms d'autres champs (`+ - * /`, `round2`, `min`, `max`), par exemple un champ de quantité multiplié par un autre champ. Le résultat est écrit au format français ou anglais du document. Un `calc` ne contient aucun nombre qui représente un prix : un prix est la valeur initiale d'un champ écrite par une balise marquée, et un nombre tapé dans `calc` comme prix est un montant écrit à la main (§7.4).

L'emploi demande les droits **`forms.fill`** (tout champ) et **`pdf.script`** (tout `calc`) : un module qui ne déclare ni l'un ni l'autre ne peut pas appeler `field`, ou seulement sans `calc` (§3.4, règle P8).

```liquid
{% field name: "qty1", type: "number", w: 20 %}
{% field name: "qty2", type: "number", w: 20 %}
{% field name: "total_qty", type: "number", w: 20, readonly: true, calc: "qty1 + qty2" %}
{% field name: "boxes", type: "number", w: 20, readonly: true, calc: "round2(qty1 * qty2)" %}
```

### 11.4 PDF/A

Un document PDF/A (le profil d'archive, ISO 19005) ne peut porter aucun script. Un moteur qui offre un mode PDF/A DOIT refuser un `calc` et tout JavaScript du document, par une erreur (la mise en œuvre de référence le fait avec l'option `--pdfa`), et NE DOIT PAS prétendre que sa sortie est un fichier PDF/A complet si elle ne l'est pas. PDF/A et le droit `pdf.script` s'excluent pour une sortie donnée.

### 11.5 HTML libre

Un modèle PEUT écrire du HTML dans ses gabarits et ses pages Markdown, et du CSS dans ses feuilles. Il est borné par le §2.3 (aucune ressource distante), par le §7 (aucun montant écrit à la main), et par les classes du contrat du §4.3 quand il style la sortie d'une balise.

---

## 12. Bibliothèques dans le paquet

Un moteur de gabarit, un moteur Markdown, une bibliothèque de QR, une bibliothèque de formulaire PDF : chacun est un **fichier du paquet** (sous `print/libs/`), déclaré dans `libs` du manifeste d'impression, et **jamais une URL** :

| Membre | Sens |
|---|---|
| `id` | un identifiant, unique dans `libs` |
| `role` | `template-engine`, `markdown`, `qrcode`, `pdf-forms`, ou `other` |
| `version` | la version de la bibliothèque |
| `license` | un identifiant SPDX |
| `path` | le fichier, relatif à `print/`, NE DOIT PAS être une URL (règle P2) |
| `sha256` | l'empreinte du fichier, qui DOIT être égale à celle du manifeste du paquet (règle P5) |

```json
"libs": [
  { "id": "liquidjs", "role": "template-engine", "version": "10.31.0", "license": "MIT",
    "path": "libs/liquid.browser.min.js",
    "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08" },
  { "id": "qrcode-generator", "role": "qrcode", "version": "1.4.4", "license": "MIT",
    "path": "libs/qrcode.min.js",
    "sha256": "60303ae22b998861bce3b28f33eec1be758a213c86c93c076dbe9f558c11c752" }
]
```

Un moteur qui exécute lui-même les gabarits PEUT employer son propre moteur à la place de la bibliothèque du paquet, si la sortie est la même ; un moteur qui exécute les gabarits dans la page emploie les bibliothèques du paquet. Une bibliothèque dont l'empreinte ne correspond pas est refusée, de même qu'un script qui n'est pas dans `libs`.

---

## 13. Le contrôle

Le contrôle prouve qu'un document dit ce que dit le tarif. Un moteur d'impression DOIT l'offrir, et un document qui y échoue NE DOIT PAS être présenté comme un résultat de ce module.

### 13.1 Ce qui est contrôlé

1. **Rejeu.** Chaque élément portant `data-amount` est évalué de nouveau par un lecteur de la partie 1 à partir de `data-product` et `data-input` (§7.2), et son montant est comparé au centime. Une cellule de grille est évaluée avec les choix fixes de son tableau, ses `data-x` et `data-y` sur les deux axes nommés par `data-axis-x` et `data-axis-y`, et son `data-with` ; son montant est comparé au prix de base (§7.3.1), ou au total unitaire quand la grille a `data-price="total"`. Une case vide est un écart quand un choix permet de faire l'article. Une cellule de matrice est évaluée avec tout son `data-input`. Une valeur écrite « inclus » est évaluée aussi : elle ne doit rien ajouter. Un écart nul est exigé.
2. **Texte du PDF.** Chaque montant marqué, tel qu'il est imprimé, se retrouve dans le texte du PDF, autant de fois qu'il est imprimé. Une grille coupée par le moteur échoue ici.
3. **Aucun montant hors marque** (règle P9) : aucun texte de la sortie ne ressemble à un montant (un nombre suivi d'un symbole ou d'un code de monnaie) hors d'un élément marqué, d'un `manual` ou des zones explicatives du §7.5 (`oqf-explain`, `oqf-option__form`).
4. **Liens.** Chaque lien interne pointe vers un identifiant du document ; les externes sont listés.
5. **Pages.** Le nombre de pages et la taille de chaque page s'accordent avec le papier et les pages nommées (`pdfinfo` ou un outil équivalent) : une page dont la taille n'est celle d'aucun des papiers du document (ses règles `@page`, ou les `papers` que donne l'appelant) est listée dans `pages.mismatch`.
6. **Identifiants bruts.** Aucun identifiant brut du tarif n'est imprimé là où un libellé est attendu (un id de valeur, un id de propriété) : chacun trouvé est listé dans `raw_ids`.
7. **Empreintes et ressources.** Les fichiers de `print/` sont ceux du manifeste du paquet (§2.2), les bibliothèques ont leurs empreintes (§12), et le document ne charge rien de l'extérieur (§2.3) : tout `src`, `href` de ressource, `url()` et `@import` qui n'est pas local, et toute demande bloquée pendant le rendu du document (§2.3), est listé dans `resources.remote`.
8. **Erreurs et images.** Le nombre d'erreurs visibles (§5.6) est nul ; les images manquantes sont comptées et signalées.

### 13.2 Le rapport

Un moteur écrit un rapport en JSON, avec au moins :

```json
{
  "ok": true,
  "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "model": "price-list",
  "replay": { "amounts": 128, "tables": 3, "mismatches": [] },
  "pdf": { "expected": 128, "missing": [] },
  "unmarked": [],
  "manual": [ { "text": "160 € HT", "page": 2 }, { "text": "199.00 €", "page": 11, "kind": "documentation" } ],
  "filters": { "amounts": 12 },
  "links": { "internal": 14, "broken": [], "external": 2 },
  "pages": { "count": 12, "sizes": ["210x297", "210x297", "420x297"], "mismatch": [] },
  "images": { "placed": 9, "distinct": 7, "missing": 1, "rules_unresolved": [] },
  "hashes": { "checked": 22, "bad": [] },
  "raw_ids": [],
  "resources": { "remote": [] },
  "errors": []
}
```

Une entrée de `manual` a `kind: "documentation"` quand le montant est dans du code de documentation (règles P1 et P9) : elle est listée mais n'est ni une violation ni rejouée.

`ok` est le verdict du §13.3. L'étape qui construit le document écrit un rapport plus court qui lui est propre, `report.json` à côté du HTML, que le contrôle complète : `package` (l'identifiant du tarif), `model`, `paper` (le jeton de papier), `amounts` (le nombre de montants marqués), `images` (`placed`, `distinct`, `missing`), `errors`, et `pages`, une liste de `{ id, paper, amounts }`, un par page ou partie.

Un moteur PEUT laisser son utilisateur choisir la rigueur d'application des droits du §3.4 (par exemple une option `--rights enforce|warn|off` d'une ligne de commande). C'est informatif : la règle P8 est obligatoire pour la conformité, et un validateur la signale quelle que soit l'option.

### 13.3 Verdict

Le contrôle **réussit** (`ok` vaut `true`) quand `replay.mismatches`, `pdf.missing`, `unmarked`, `links.broken`, `pages.mismatch`, `hashes.bad`, `raw_ids`, `resources.remote` et `errors` sont vides. Un programme DEVRAIT signaler un échec par un code de sortie non nul, et DEVRAIT montrer le verdict du contrôle à côté du document.

---

## 14. Styles et thèmes

Cette section est **informative**. Un style est un fichier de réglages (§4) et une feuille (§4.3), mis dans un dossier qu'un modèle étend (§4.2) ; les modèles de départ sont publiés dans `print/0.4/starters/` (`classic`, `modern`, `inventive`, `catalogue`, `dense-list`, avec les mises en page `table-and-photo`, `two-columns`, `photo` et `product-page`), libres d'être copiés et changés : chaque dossier de modèle de départ contient `settings.json`, `main.liquid` (un gabarit générique) et `style.css` ; les mises en page (`table-and-photo.liquid`, `two-columns.liquid`, `photo.liquid`, `product-page.liquid`, `layouts.css`, dans `starters/layouts/`) se copient dans `print/shared/layouts/`. Copier le dossier d'un modèle de départ dans `print/models/<nom>/` d'un paquet, et `extends: "models/classic/settings.json"` le lit. Un modèle de départ copié DOIT recevoir un identifiant de modèle unique dans le manifeste (par exemple `starter-classic` si le paquet a déjà un modèle `classic`). Cinq sont décrits.

| Style | Aspect | Réglages qui le font |
|---|---|---|
| `classic` | une liste de prix papier : une police à empattements, un titre avec un filet fin, des tableaux serrés aux bordures légères, un pied discret | `--oqf-font: Georgia, serif`, `--oqf-title-rule: 1px solid #999`, `--oqf-grid-head-bg: #efe9df` |
| `modern` | aéré : une police sans empattement, des couleurs franches, de grandes marges, des en-têtes de tableau à plat | `--oqf-font: "Inter", sans-serif`, `--oqf-accent-color: #0b5aa2`, `--oqf-margin-left: 22mm`, `--oqf-grid-rule: 0` |
| `inventive` | un magazine : une grille visuelle, de grandes photos, un bandeau de couleur par gamme, les couleurs de la marque | `layout.thumbnails: "cards"`, `show.images: true`, `--oqf-title-size: 28pt`, `--oqf-accent-color: #d1495b`, une feuille avec un liseré épais par gamme |
| `catalogue` | commercial : un titre dans un bandeau de couleur, de grandes images, les prix sous les vignettes | `--oqf-title-color: #fff`, `layout.thumbnails: "cards"`, `show.thumbnail_price: true` |
| `dense-list` | une longue liste de prix en petits caractères : aucune image, des tableaux serrés | `--oqf-size: 7.4pt`, `--oqf-grid-size: 6.8pt`, `show.images: false`, petites marges |

Deux rendus illustratifs d'une liste de prix de l'exemple des volets roulants, au style classique et au style moderne. Chaque montant montré est un montant que donne le lecteur.

![Le style classique](../assets/render-classic.fr.png)

![Le style moderne](../assets/render-modern.fr.png)

```json
{
  "id": "modern",
  "extends": "models/classic/settings.json",
  "theme": {
    "--oqf-font": "Inter, Helvetica, Arial, sans-serif",
    "--oqf-size": "9.5pt",
    "--oqf-accent-color": "#0b5aa2",
    "--oqf-title-rule": "0",
    "--oqf-grid-rule": "0",
    "--oqf-grid-head-bg": "#e8f0f8",
    "--oqf-margin-left": "22mm",
    "--oqf-margin-right": "22mm"
  },
  "layout": { "thumbnails": "cards" }
}
```

Une marque fictive de fournisseur ajoute son logo, ses couleurs et ses polices de la même façon : `extends` un style, un `logo`, quelques variables `theme`, une feuille dans `css`.

---

## 15. Règles du module d'impression

Un paquet qui porte `print/` est conforme à cette partie quand les documents de `print/` correspondent à leurs schémas et que ces règles tiennent. Un validateur DOIT signaler une violation avec le numéro de la règle. Les règles de la partie 1 §15 ne changent pas.

| # | Règle |
|---|---|
| P1 | Aucun gabarit, page Markdown, fichier de réglages ou style ne contient de montant écrit à la main (un nombre avec un symbole ou un code de monnaie) hors d'un `manual` déclaré (§7.4). Un montant écrit dans du code de documentation (`<pre>`, `<code>`, un bloc `{% raw %}`, un bloc Markdown délimité ou du code en ligne) n'est pas un montant écrit à la main |
| P2 | Aucune ressource, bibliothèque ni style n'est adressé depuis l'extérieur du paquet : aucune adresse `http:`, `https:`, `ftp:`, `file:` ni relative au protocole dans `libs`, `src`, `url()`, `@import` ; et aucune demande n'est bloquée pendant le rendu du document, réseau coupé (§2.3, §12) |
| P3 | Chaque fichier de `print/` est listé dans `files` du manifeste du paquet, avec son empreinte (§2.2) |
| P4 | Le document de tarif ne porte aucune information d'impression : aucun membre `print`, aucun membre dont le nom commence par `x-print` (§1.2) |
| P5 | L'empreinte de chaque bibliothèque de `libs` est égale à celle listée pour le fichier dans le manifeste du paquet (§12) |
| P6 | Le manifeste et les réglages sont valides : identifiants de modèle uniques, au plus un `default`, un seul de `template` ou `pages` par modèle, le papier par défaut dans `formats`, chaque jeton de `named` et de `formats` un jeton de papier, aucune boucle dans `extends`, un `paper` hors de `formats` refusé (§3, §4) |
| P7 | `target.tariff` est le `tariff.id` du paquet, sa `tariff.version` est dans `target.versions`, `target.sha256`, s'il est donné, est le SHA-256 de `tariff.json`, et `tariff.currency` vaut `EUR` (§3.1, §7.7) |
| P8 | Toute fonction qu'un gabarit d'un modèle appelle a ses droits déclarés dans le `rights` de ce modèle, et ceux-ci figurent dans le `rights` du module (§3.4, Annexe A). Vérifiée par analyse statique ; un appel construit dynamiquement n'est pas couvert |
| P9 | La sortie n'a aucun montant hors d'un élément marqué, d'un `manual`, d'un code de documentation (comme en P1) ou d'une zone explicative (`oqf-explain`, `oqf-option__form`) (§7.1, §7.5, §13.1) |

Les règles qu'un schéma peut vérifier (P2 pour `libs`, P4, P6 en partie) ont leurs documents faux dans la liste de `schemas/0.4/check.mjs`. Les autres ont des cas d'essai dans `conformance/0.2/print/`, que les versions suivantes gardent, complétée par `conformance/0.3/print/` pour ce que la 0.3 ajoute à P2 et P7. Dans la suite de la 0.2, `valid/` contient des paquets conformes, et `invalid/` un paquet par règle (`rule-P1-…`, `rule-P3-…`, `rule-P5-…`, deux pour P7, `rule-P8-…`, `rule-P9-…`). La règle P8 est vérifiée par analyse statique des gabarits : un appel construit dynamiquement (un nom de balise calculé à l'exécution) n'est pas couvert.

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "modules": ["print"],
  "files": [ { "path": "print/manifest.json", "sha256": "…" } ] }
```

---

## 16. Hors de la 0.4

Laissé pour des versions ultérieures : la page d'entrée `print/index.html` avec ses paramètres dans le fragment de l'adresse (`model`, `scope`, `range`, `product`, `selection`, `paper`, `lang`, `market`, `tax`), le membre `entry` du manifeste d'impression, et les conditions de revendeur lues par un gabarit (le droit `conditions.read` ; les prix de vente sont imprimés par la partie 5 §9.3) ; une mise en œuvre de référence PEUT offrir une telle page, comme commodité informative que la 0.4 ne définit pas ; des couches de revendeur et de groupement d'achat qui déplacent, ajoutent ou remplacent des pages des modèles du fournisseur sans toucher à son paquet ; des documents et pages de présentation liés à un produit, une gamme ou une valeur choisie (fiches techniques, notices de pose, images de page), avec leur catégorie et leur réglage d'impression ; une hausse tarifaire annoncée comme un document d'ajustement appliqué avant les conditions du revendeur ; des explications en texte libre écrites par l'auteur avec des variables lues dans le tarif (`explain.json`) ; des tarifs dans une autre monnaie que l'euro ; l'écriture de droite à gauche et verticale ; un contrôle d'autres sorties que HTML et PDF (partie 5 §9.7) ; un éditeur visuel et son protocole d'aperçu ; le choix automatique du traitement d'une grille large ; un test du PDF indépendant du moteur. La référence des fonctions est l'Annexe A ; le bon de commande fournisseur ne fait pas partie de ce module : c'est le module `factory` de la partie 4 ([part-4-factory.fr.md](part-4-factory.fr.md)).
