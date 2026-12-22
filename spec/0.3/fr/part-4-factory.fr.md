# OpenQuote Format 0.3 — Partie 4 : Usine (brouillon de travail)

Statut : **brouillon de travail 0.3**. Ce fichier est le miroir français de [part-4-factory.md](../en/part-4-factory.md), qui est le texte normatif ; en cas de différence, le texte anglais prévaut.

La Partie 4 est un **module facultatif**. Elle dit comment un paquet donne les **bons de commande fournisseur** qu'un atelier ou un fabricant demande en plus de la commande du revendeur : les bons qu'un revendeur remplit pour chaque fournisseur, aujourd'hui à la main, à partir d'une commande qui dit déjà tout. Un **plan** dit, pour une commande et un paquet, quels bons sont nécessaires, quelles lignes porte chacun et ce que doit contenir chaque zone ; les bons sont ensuite dessinés en HTML et en bons PDF à vrais champs. Un lecteur de la Partie 1 n'a pas besoin de cette partie, l'ignore, et reste conforme (partie 0 §4.5). Les mots DOIT, NE DOIT PAS, DEVRAIT, PEUT se lisent comme dans la RFC 2119.

Le module repose sur une idée : **un bon aide le revendeur, il ne décide pas**. Le tarif ne porte rien pour l'atelier ; la commande reste valide ou non selon la partie 1 et la partie 2 §4 ; le plan pré-remplit ce que la commande dit, laisse vide et **signale** ce qu'il ne sait pas dire, et le revendeur corrige à la main. Rien n'est envoyé nulle part, et aucun montant n'est écrit.

Sommaire : 1 Portée et principes · 2 Le dossier `factory/` · 3 Le manifeste d'usine · 4 Les zones : `mapping.json` · 5 Tables de correspondance · 6 Le plan · 7 Le répartiteur et les scripts · 8 Gabarits de bons · 9 Description ou gabarit · 10 Rendu · 11 Le contrôle · 12 Règles du module d'usine · 13 Hors de la 0.3 · Annexe A Référence des fonctions (catégorie *Gabarits de bons*)

---

## 1. Portée et principes

### 1.1 Ce que définit cette partie

- le dossier `factory/` d'un paquet et ses fichiers (§2) ;
- son manifeste `factory/manifest.json`, les bons et les règles qui les choisissent (§3) ;
- les zones d'un bon et l'origine de chaque valeur (§4), et les tables de correspondance (§5) ;
- le **plan** : le document qui dit ce que doit montrer chaque bon (§6) ;
- le répartiteur et les scripts, pour ce que les tables et les expressions ne savent pas dire (§7) ;
- les fonctions de gabarit des bons, et la description déclarative `design.json` (§8, §9) ;
- le rendu du plan en HTML et en bons PDF (§10) ;
- le contrôle qui prouve qu'un PDF dit ce que dit le plan (§11).

Les noms, les paramètres et le HTML écrit par les fonctions de gabarit de cette partie sont dans l'Annexe A, catégorie *Gabarits de bons*, générée à partir du catalogue `print/0.3/functions.json`, et normative.

Elle ne définit pas de moteur de PDF (partie 3 §8.6), ni la façon dont un programme montre la commande au revendeur.

### 1.2 Principes

1. **Séparation.** Un document de tarif NE DOIT PAS porter le module d'usine sous ses propres noms : un membre `factory`, ou un membre dont le nom commence par `x-factory`, à la racine du tarif est refusé (règle F3). `factory/` désigne les produits du tarif par leurs identifiants, jamais l'inverse, et rien dans `factory/` n'entre dans un prix (règle F13).
2. **Le lecteur ignore `factory/`.** Un paquet sans `factory/`, ou avec un `factory/` qu'un lecteur ne connaît pas, se chiffre exactement de la même façon. Un module NE DOIT PAS changer le résultat d'une évaluation (partie 0 §4.5).
3. **Le plan est la source unique.** Le chemin est *commande et paquet → plan → HTML → PDF*. Tout ce qui est écrit sur un bon est d'abord dans le plan ; un gabarit dessine le plan, ne calcule rien et ne teste rien sur la commande.
4. **Aider, pas décider.** Rien ne bloque. Une valeur que le plan ne sait pas donner est laissée vide et **signalée** ; chaque champ reste modifiable à la main. Le bon ne dit pas si une commande est valide : cela reste au tarif et à la partie 2 §4. Rien n'est envoyé : cette partie n'a aucun droit réseau (§3.6).
5. **Déterminisme.** Un même programme, avec la même commande, le même paquet et la même demande, donne le même plan, octet pour octet ; deux programmes donnent des plans **équivalents**, identiques dans leur forme comparable (§6.6).
6. **Aucun montant.** Un bon ne porte ni prix ni total de prix, et aucun droit de calculer un prix n'existe dans ce module (règle F10).
7. **Deux étages, dont un portable.** Le **planificateur** (commande vers plan) est une logique pure du type JavaScript, sans bibliothèque PDF ni DOM, pour qu'il s'exécute dans un navigateur comme sur un serveur ; le **moteur de rendu** (plan vers HTML, puis vers PDF à champs) est la chaîne de la partie 3 (§10).

### 1.3 Termes de cette partie

**module d'usine** : le dossier `factory/` d'un paquet et les programmes qui en font des bons. **bon** : un bon de commande fournisseur, un document d'une ou plusieurs pages avec ses propres zones et sa propre règle de lignes. **zone** (*slot*) : une case nommée d'un bon (`customer`, `width`, `glass`) ; le même mot sert pour la zone dans le plan et pour son champ dans le PDF. **unité** : ce qu'un bon sert : un article commandé ou une instance d'un de ses composants (§3.3). **entrée** : ce que représente une ligne d'un tableau, ou une fiche : une unité, ou plusieurs unités identiques fusionnées (§3.4). **cellule** : le contenu d'une zone pour une entrée : une valeur, un état et une origine (§6.3). **plan** : le document du §6. **demande** (*request*) : ce que l'appelant donne en plus de la commande et du paquet : la langue, la date, le nombre de documents (§6.5). **répartiteur** : le script qui ajoute ou retire des bons pour des unités (§7). **planificateur d'usine**, **moteur de rendu d'usine** : les deux classes de programme de la partie 0 §4.2.

### 1.4 Un petit exemple complet

Un paquet qui porte le tarif `demo_windows` et un module d'usine de trois bons : un tableau pour les fenêtres, une fiche pour les portes d'entrée, et une annexe de la fiche de porte pour les portes qui ont une imposte.

```
demo_windows/
  manifest.json                 liste chaque fichier ci-dessous, factory/ compris, avec son empreinte
  tariff.json
  factory/
    manifest.json
    tables/ colour_code.json  glass_code.json  lock_code.json
    forms/
      window-reno/   mapping.json  design.json
      door-sheet/    mapping.json  design.json
      door-fanlight/ mapping.json  main.liquid
    shared/  components/door-sketch.liquid
    images/  hand-left.svg  hand-right.svg
```

Un extrait de `manifest.json` du paquet (la liste `files` ne montre que cinq des fichiers) :

<!-- check: package-manifest -->
```json
{
  "oqf": "0.3",
  "tariff": { "id": "demo_windows", "version": "2026.1" },
  "modules": ["factory"],
  "files": [
    { "path": "tariff.json", "sha256": "c5b8dd82d201776e84ae7d2ad882f8c113b810a21c17356734f1d59a5f949ba3" },
    { "path": "factory/manifest.json", "sha256": "87b1f1d08b816bbea87fa026af1e8b1652f84a3c2cf9cb2e2a2b44bc08a26207" },
    { "path": "factory/forms/window-reno/mapping.json", "sha256": "9570cc287b4a60b6bea8cddab0d2712cbd4385515b4f330ca833939766abca90" },
    { "path": "factory/forms/window-reno/design.json", "sha256": "d9f7ee2cb1d443adbc1a3e3297ec7a7c82f1826f62b1dfed4a2235df7ed9bdf1" },
    { "path": "factory/tables/glass_code.json", "sha256": "a920b8fec6e4671e654c3979e00a38a543660260681c9a6de74d9b101a98267c" }
  ]
}
```

`factory/manifest.json` (les fichiers des trois bons s'écrivent de la même façon et ne sont pas tous montrés) :

<!-- check: manifest name="full" -->
```json
{
  "factory": "0.3",
  "id": "demo-windows-factory",
  "name": { "en": "Workshop forms: windows and doors", "fr": "Bons d'atelier : fenêtres et portes" },
  "version": "1.0.0",
  "defaultLocale": "en",
  "locales": ["en", "fr"],
  "target": { "tariff": "demo_windows", "versions": ">=2026.1 <2027" },
  "page": { "size": "A4", "orientation": "portrait", "margin": "10mm" },
  "uses": { "print": ["fonts/inter-latin-400-normal.woff2", "shared/theme.css"] },
  "tables": [
    { "id": "colour_code", "path": "tables/colour_code.json" },
    { "id": "glass_code", "path": "tables/glass_code.json" },
    { "id": "lock_code", "path": "tables/lock_code.json" }
  ],
  "forms": [
    { "id": "window-reno", "label": { "en": "Windows, renovation order form" }, "layout": "table",
      "serves": { "products": ["win_pvc_reno_1v", "win_pvc_reno_2v"] },
      "path": "forms/window-reno/", "design": "design.json", "mapping": "mapping.json",
      "page": { "size": "A4", "orientation": "landscape" },
      "entries": { "mode": "merge-identical", "perPage": 12, "blank": "fill" },
      "rights": ["forms.fill"] },
    { "id": "door-sheet", "label": { "en": "Entrance door sheet" }, "layout": "sheet",
      "serves": { "ranges": ["doors"], "level": "item" },
      "path": "forms/door-sheet/", "design": "design.json", "mapping": "mapping.json",
      "entries": { "mode": "per-unit" },
      "rights": ["forms.fill"] },
    { "id": "door-fanlight", "label": { "en": "Fanlight annex" }, "layout": "sheet",
      "follows": "door-sheet", "when": "fanlight != 'none'",
      "path": "forms/door-fanlight/", "template": "main.liquid", "mapping": "mapping.json",
      "entries": { "mode": "per-unit" },
      "rights": ["forms.fill"] }
  ],
  "output": { "documents": "one" },
  "rights": ["forms.fill"]
}
```

Le manifeste du paquet liste `factory` dans `modules` (partie 1 §1.1).

---

## 2. Le dossier `factory/`

### 2.1 Arborescence

```
factory/
  manifest.json              obligatoire : le manifeste d'usine (§3)
  forms/<id>/                un dossier par bon
    mapping.json             les zones et leurs sources (§4)
    design.json              la description du bon (§9), OU
    main.liquid              le gabarit du bon (§8)
    settings.json            facultatif : les réglages de la partie 3 §4.1 (theme, css, footer, logo, show, layout)
    style.css                facultatif
    preview.png              facultatif
  tables/*.json              tables de correspondance (§5)
  scripts/*.js               le répartiteur et les scripts de bon (§7), un fichier autonome chacun
  libs/                      bibliothèques déclarées dans `libs` (§7.6)
  shared/                    mises en page, composants et thème du module (partie 3 §5.2)
  data/*.json                textes fixes (légendes, consignes), lus comme `data.<nom>` (partie 3 §5.5)
  images/  fonts/            pictogrammes et polices du module
  locales/<tag>/             variantes par langue, avec les mêmes chemins (partie 3 §6.6)
```

Le membre `paper` de la partie 3 §4.1 ne s'applique pas à un bon et est ignoré : le papier d'un bon est donné par le §3.5.

Comme pour `print/` (partie 3 §2.1), un lecteur trouve un bon par son `path` dans le manifeste, jamais en parcourant les dossiers.

### 2.2 Fichiers et empreintes

Les fichiers de `factory/` sont des fichiers du paquet comme les autres : chacun est listé dans `files` du manifeste du paquet (partie 1 §1.1) avec son SHA-256, et un lecteur DOIT rejeter le paquet si une empreinte ne correspond pas. Un fichier de `factory/` absent de cette liste rend le paquet invalide, et un `factory/` que `modules` ne liste pas aussi (règle F1). Conséquence voulue : un changement d'un bon, d'une table ou d'un script est une nouvelle version du paquet. Ce n'est pas une nouvelle `tariff.version`, et une commande qui porte `tariff.contentSha256` passe toujours (partie 2 §2).

### 2.3 Chemins, ressources et réseau

Chaque chemin du manifeste, des bons et des scripts est relatif à `factory/`, NE DOIT PAS commencer par `/` et NE DOIT PAS contenir `..`. Rien n'est chargé hors du paquet : aucune adresse `http:`, `https:`, `ftp:`, `file:` ou sans protocole (`//`) dans une ressource, une bibliothèque, un style, une police ou un script (règle F2). Un script de `factory/scripts/` n'a aucun moyen d'atteindre le réseau (§7.4). Un **script de page** (un élément `script` ou un attribut d'événement dans le HTML écrit depuis un gabarit) est permis, et le moteur de rendu coupe le réseau pendant le rendu, comme le dit la partie 3 §2.3 : une demande qu'il bloque est listée dans `resources.remote` du rapport et fait échouer le contrôle (règle F2).

### 2.4 Liens avec `print/`

`factory/` a son propre manifeste, ses propres bons et son propre dossier, et il **réutilise** de la partie 3 ce que les deux modules partagent : le langage de gabarit (partie 3 §5), le contrat CSS (partie 3 §4.3), le schéma de réglages, les fonctions de l'Annexe A, et la chaîne HTML vers PDF puis champs (partie 3 §8, §11.3). Ce n'est pas un modèle de `print/`, car un modèle d'impression est choisi par l'utilisateur, alors qu'un bon est choisi par la **commande**, que plusieurs bons servent une même commande, et qu'un bon a des règles de lignes. Un paquet sans `print/` a un `factory/` complet.

`uses.print` liste des fichiers de `print/` (polices, `shared/theme.css`, images, bibliothèques) que les gabarits de `factory/` PEUVENT lire, en lecture seule, sans les copier. Chaque chemin DOIT être un fichier de `print/` et `print` DOIT figurer dans `modules` (règle F1). Le lien va de `factory/` vers `print/`, jamais l'inverse.

Un nom donné à `layout` ou à `render` dans un bon est cherché, comme en partie 3 §5.4, dans le dossier du bon, puis dans `factory/shared/`, puis dans les dossiers des fichiers `.liquid` de `uses.print`, dans cet ordre, et nulle part ailleurs. La recherche est faite **pour chaque bon** : un fichier du dossier d'un bon n'est jamais trouvé par un autre bon du même document, si bien que deux bons peuvent avoir chacun un fragment du même nom. Un `design` (§9) cherche de la même façon le nom d'un bloc `render`. De `print/`, un moteur de rendu ne lit que les fichiers que `uses.print` liste, qui sont des fichiers du paquet avec leur empreinte ; il ajoute au document les feuilles de style de la liste, dans l'ordre de la liste, un `url()` relatif d'une telle feuille DOIT nommer un autre fichier de la liste (une police, une image), et une image de la liste s'écrit `print/<chemin>` là où un bon nomme une image. Un moteur de rendu NE DOIT PAS fournir un gabarit sous un nom que le paquet peut employer.

---

## 3. Le manifeste d'usine

`factory/manifest.json` décrit le module : quels bons il contient, quels produits ils servent, quelles tables et quels scripts ils emploient. Il est validé par `schemas/0.3/factory-manifest.schema.json`. Un programme le reconnaît à son membre `factory`, que n'a aucun manifeste d'impression.

### 3.1 Membres

| Membre | Obligatoire | Sens |
|---|---|---|
| `factory` | oui | la version de cette partie : `"0.3"` |
| `id`, `name`, `version` | oui | identité du module (comme partie 3 §3.1) ; `id` ne contient pas deux `_` de suite |
| `description` | non | un texte par langue |
| `defaultLocale`, `locales` | `defaultLocale` oui | les langues des textes des bons |
| `target` | oui | `{ "tariff": id, "versions"?: intervalle, "sha256"?: empreinte }` comme partie 3 §3.1 ; `tariff` DOIT être le `tariff.id` du paquet ; `sha256` est le SHA-256 des octets de `tariff.json` (jamais de `manifest.json`), pour lier le module à une version exacte (règle F4) |
| `page` | non | le papier par défaut des bons (§3.5) : `size`, `orientation`, `margin` ; il n'y a ni `formats` ni `named`, le papier d'un bon est fixe |
| `uses` | non | `{ "print": [chemins] }`, fichiers de `print/` que les gabarits PEUVENT lire (§2.4) |
| `tables` | si un bon emploie une table | une liste **explicite** de `{ "id", "path" }` (§5) |
| `forms` | oui | les bons (§3.2), au moins un, une liste **explicite et ordonnée** : l'ordre de la liste est l'ordre des bons dans le document |
| `output` | non | `{ "documents": "one" \| "per-form" }` : un PDF pour l'ensemble (défaut) ou un par bon ; la demande PEUT le changer (§6.5) |
| `scripts` | non | le répartiteur et les scripts de bon (§7.1) |
| `rights` | non | les droits dont le module a besoin, dans la liste fermée du §3.6 |
| `libs` | non | les bibliothèques du module (§7.6, partie 3 §12) |

Tout autre membre DOIT s'appeler `x-...` et est ignoré (partie 0 §4.4). Les noms `writers` et `send` sont **réservés** (§13) : un manifeste qui les emploie est refusé.

### 3.2 Les bons

Une entrée de `forms` :

| Membre | Obligatoire | Sens |
|---|---|---|
| `id` | oui | l'identifiant du bon, unique, sans deux `_` de suite |
| `label` | oui | un texte par langue |
| `layout` | oui | `table` (un tableau de lignes, paginé) ou `sheet` (une fiche par entrée) |
| `serves` | sauf si `follows` | `{ "products"?: [ids], "ranges"?: [ids], "level"?: "item" \| "instance" \| "any" }`, au moins `products` ou `ranges` : les unités que ce bon sert (§3.3) ; `level` vaut `any` par défaut |
| `when` | non | une condition : une expression de la partie 1 §8, en texte, sur les valeurs choisies pour l'unité (§3.3) |
| `follows` | à la place de `serves` | l'identifiant d'un autre bon : ce bon est une **annexe** de celui-là (§3.3) |
| `path` | oui | le dossier du bon, relatif à `factory/`, terminé par `/` |
| `mapping` | oui | le fichier des zones, relatif à `path` (§4) |
| `design` ou `template` | exactement un | `design` : la description du bon, un fichier JSON dont le HTML est écrit (§9) ; `template` : un gabarit du langage de la partie 3 §5, pour un bon très dessiné (§8). Jamais les deux (règle F4) |
| `settings` | non | le fichier de réglages (partie 3 §4.1), `settings.json` par défaut |
| `page` | non | le papier de ce bon (§3.5) |
| `entries` | oui | la règle des lignes ou des fiches (§3.4) |
| `rights` | non | les droits du bon, parmi ceux du module (§3.6) |
| `preview` | non | une image |

Un bon est choisi par la commande, non par l'utilisateur. Le mot `group` est réservé (§13) et refusé en 0.3.

### 3.3 Unités, et quels bons les servent

**Unités.** Un bon n'est pas choisi pour les articles de la commande mais pour des **unités** : un article commandé (`items[]`, partie 2 §2) et, récursivement, chaque instance de chacun de ses composants (`result.components[].instances[]`, partie 1 §12). Une unité a un **chemin** : `1` est l'article de la ligne 1, `1/left_screen/0` est la première instance du composant `left_screen` de cet article. C'est ce qui permet qu'un moteur ou un verre soit servi par son propre bon. `level` restreint : `item` pour les unités racines seulement, `instance` pour les instances seulement, `any`.

**La portée d'expression d'une unité.** `when`, `expr` et `check` (§4.2) sont des expressions de la partie 1 §8 lues dans la portée de l'**unité** : les propriétés de l'unité par leur identifiant (la valeur de `result.properties`, `null` si la propriété n'est pas visible), `quantity`, `market`, `parent.x`, `c.x` (la première instance du composant `c`), et `item.product`, `item.range`, `item.mark`, `item.line`, `item.quantity` (`item` est un mot réservé de la partie 1 §2.1). Il n'y a ni valeurs calculées, ni constantes, ni tables du tarif : un bon lit ce que la commande contient déjà, de sorte qu'**aucune évaluation et aucun prix** n'est nécessaire. Un nom qui ne se résout dans aucun produit servi par le bon est une erreur de validation (règle F5). `item.range` est l'identifiant de la première gamme, dans l'ordre du document, qui liste le produit dans ses `products` (`null` si aucune). Une instance a la `line` et le `mark` de son article commandé ; son `product`, sa `quantity`, son `market` et son `orderCode` sont ceux de son propre résultat.

**Sélection.** Pour chaque bon, dans l'ordre du manifeste, le planificateur garde les unités qui correspondent à `serves` (produit ou gamme) et à `level`, puis celles pour lesquelles `when` est vrai. Le produit passe d'abord : le choix entre neuf et rénovation est presque toujours un choix de produit, donc un bon par famille de produits n'a besoin d'aucune condition. `when` ne sert qu'à raffiner à l'intérieur d'un produit servi (une option, un type de vitrage).

**Annexes.** Une **annexe** est un bon comme les autres (zones, gabarit ou description, entrées, papier) qui porte `follows` à la place de `serves`. Ses unités sont celles du bon suivi pour lesquelles `when` est vrai ; sans unité, pas d'annexe et pas de page. Ses pages viennent après la dernière page du bon qu'elle suit, dans l'ordre de `forms[]` du plan (§6.2, §10.3) : une annexe n'est jamais intercalée entre les pages du bon qu'elle suit. Une annexe PEUT avoir son propre papier (un plan en A3) et PEUT elle-même être suivie ; une chaîne n'a pas de boucle (règle F4).

<!-- check: form -->
```json
{ "id": "door-fanlight", "label": { "en": "Fanlight annex" }, "layout": "sheet",
  "follows": "door-sheet", "when": "fanlight != 'none'",
  "path": "forms/door-fanlight/", "template": "main.liquid", "mapping": "mapping.json",
  "entries": { "mode": "per-unit" } }
```

**Un bon que seul un répartiteur ajoute.** Un bon qu'aucune unité ne doit atteindre d'elle-même (une fiche spéciale que seul un répartiteur décide d'ajouter, §7.3) déclare `"when": "false"` : la sélection ne le choisit jamais, et seule l'opération `add-form` du répartiteur y met des unités.

**Un composant est servi par le bon de son propre produit** (un moteur par le bon du moteur, non par le bon de son parent) ; un bon parent qui veut montrer un composant lit `c.x`. Deux bons qui servent la même unité la servent tous les deux : un volet roulant, son moteur et son verre donnent trois bons.

**Non servi.** Une unité servie par aucun bon est **listée** dans `unserved` du plan, jamais perdue et jamais bloquante (§6.2) : le revendeur décide. Le contrôle la montre (§11.1).

### 3.4 La règle des entrées

`entries` dit ce que représente une ligne (`table`) ou une fiche (`sheet`), bon par bon :

```
"entries": { "mode": "merge-identical", "perPage": 12, "blank": "fill" }
```

| Membre | Sens |
|---|---|
| `mode` | `per-unit` : une entrée par unité, avec la quantité de l'unité ; `per-piece` : une entrée par pièce (une unité de quantité 3 donne trois entrées de quantité 1 ; ses zones sont évaluées avec `quantity` et `item.quantity` égales à 1) ; `merge-identical` : les unités qui ne diffèrent par aucune zone d'identité sont **fusionnées en une entrée** dont la quantité est la somme. Défaut `per-unit` |
| `perPage` | `table` seulement, obligatoire : le nombre de lignes d'une page ; au-delà, les pages suivantes (§6.4). Interdit pour une `sheet` |
| `blank` | `table` seulement : `fill` (défaut) complète la dernière page de lignes vides à remplir à la main ; `none` |

**Identité.** Chaque zone d'un bon a un `merge` dans `mapping.json` (§4.1) : `identity` (le défaut : deux unités ne fusionnent que si les valeurs sont égales), `join` (les valeurs sont jointes avec `, `, pour le repère), `sum` (les quantités s'additionnent), `first` et `ignore` (hors de l'identité : la première est gardée). Deux unités fusionnent si **toutes leurs cellules `identity` sont égales** (les cellules des zones `identity` qui ne sont pas `unused`). Deux cellules sont égales quand elles ont le même `state` et, pour `filled` et `empty`, la même `value` ; une cellule à compléter (`todo`) n'est donc jamais égale à une cellule remplie. Deux cellules `todo` ne sont égales que si elles **attendent la même chose** : même `reason` et même `origin` (comparées en JSON), l'`unit` que nomme l'origine mise à part ; pour une origine de genre `script`, `op` est aussi mis à part, mais le texte demandé par le script (le `hint` de son opération `todo`) s'ajoute. Deux fenêtres dont le vitrage est inconnu de la table, l'une `dg_a` et l'autre `dg_b`, restent sur deux lignes. L'identité est celle des cellules **imprimées sur le bon** : deux articles qui ne diffèrent que par une propriété qui n'apparaît pas sur le bon sont indiscernables pour l'atelier et fusionnent. L'ordre des entrées est l'ordre de `line` de la commande, puis le rang de l'instance ; une entrée fusionnée prend la place de sa première unité. Les cellules d'une entrée fusionnée gardent l'origine de la cellule de cette première unité (pour `join` et `sum`, qui ne combinent que les cellules `filled`, de la première unité dont la cellule est `filled`) ; pour une origine de genre `item`, `units` liste toutes les unités de l'entrée et, pour `join`, `sum` et `first`, `merge` nomme la règle (§6.3).

Le nombre de lignes est écrit une seule fois, dans `perPage` : un gabarit ou une description ne l'écrit jamais (règle F12).

### 3.5 Papier

`page` a les membres de la partie 3 §3.3 (`size`, `orientation`, `margin`) et le papier d'un bon est **fixe** : un bon de fournisseur n'est pas imprimé dans un autre format au choix de l'utilisateur. Chacun des trois membres est pris, **membre par membre**, dans le premier de ceux-ci qui le donne : le `page` du bon, le `paper` de sa description (§9.2), le `page` du module ; puis A4, `portrait` et une marge de 10 mm. Un bon dont le `page` dit seulement `{ "orientation": "landscape" }`, dans un module dont le `page` dit `A3`, est imprimé en A3 paysage. Le gabarit l'écrit dans son CSS (`@page { size: A4 landscape }`), jamais dans les paramètres du moteur de PDF (partie 3 §8.2). Le plan porte le jeton de papier de chaque bon (partie 3 §8.1) et le contrôle le compare au PDF (§11.1).

### 3.6 Droits

`rights` est une liste **fermée**, déclarée par le module (l'union), par chaque bon et par chaque script, avec la même règle que la partie 3 §3.4 : un bon ou un script n'a que les droits qu'il déclare, et chacun est parmi ceux du module.

| Droit | Autorise |
|---|---|
| `order.read` | lire la commande et les unités (un script), les variables `order` et `plan` d'un gabarit |
| `tariff.read` | lire le tarif sans prix : produits et libellés (un script, un gabarit) |
| `plan.route` | les opérations `add-form` et `drop-form` (le répartiteur seulement) |
| `plan.fill` | les opérations `set` et `todo` dans son propre bon (un script de bon) |
| `forms.fill` | écrire des champs de formulaire dans le PDF (`slot`, `tick`, `pick`, `field`) |
| `pdf.script` | les calculs dans le PDF (`calc` de `field`, partie 3 §11.3) ; indisponible en PDF/A (partie 3 §11.4) |

Il n'y a **ni droit réseau, ni droit d'écrire un fichier, ni droit de calculer un prix** : rien n'est envoyé, parce qu'aucun droit ne permet d'envoyer ; et le moteur de rendu coupe le réseau pendant le rendu (§2.3). Un moteur de rendu DOIT refuser un gabarit qui appelle une fonction dont les droits ne sont pas tous déclarés par son bon (règle F7).

---

## 4. Les zones : `mapping.json`

Le fichier `mapping` d'un bon déclare ses **zones** et la **source** de chacune. C'est la partie déclarative, qu'un éditeur de bons peut écrire sans code. Il est validé par `schemas/0.3/factory-mapping.schema.json`. L'ordre des zones ne change rien sur un bon ; c'est seulement l'ordre dans lequel les cellules à compléter sont listées dans `todo[]` (§6.2).

<!-- check: mapping name="window-reno" -->
```json
{
  "form": "window-reno",
  "slots": {
    "customer": { "scope": "order", "type": "text", "label": { "en": "Customer" }, "from": { "order": "dealer.name" } },
    "ref": { "scope": "order", "type": "text", "label": { "en": "Reference" }, "from": { "order": "order.reference" } },
    "mark": { "scope": "entry", "type": "text", "label": { "en": "Mark" }, "from": { "item": "mark" }, "merge": "join" },
    "qty": { "scope": "entry", "type": "number", "label": { "en": "Qty" }, "from": { "item": "quantity" }, "merge": "sum" },
    "width": { "scope": "entry", "type": "number", "from": { "value": "width" } },
    "height": { "scope": "entry", "type": "number", "from": { "value": "height" } },
    "colour": { "scope": "entry", "type": "text", "from": { "table": "colour_code", "key": "colour", "column": "code" }, "onMiss": "todo" },
    "glass": { "scope": "entry", "type": "text", "from": { "table": "glass_code", "key": "glass", "column": "code" }, "onMiss": "todo" },
    "ral": { "scope": "entry", "type": "text", "from": { "todo": "RAL to specify" }, "when": "colour == 'special'" },
    "qty_total": { "scope": "total", "type": "number", "from": { "sum": "qty" } }
  }
}
```

### 4.1 Membres d'une zone

| Membre | Obligatoire | Sens |
|---|---|---|
| `scope` | oui | `order` : une zone d'en-tête, la même sur chaque page du bon ; `entry` : une cellule par entrée ; `total` : un total sur les entrées |
| `type` | oui | `text`, `number`, `check` (une case à cocher, vrai ou faux) ou `choice` (un groupe de cases dont une est choisie) |
| `label` | non | un texte par langue |
| `from` | oui | la source (§4.2), une seule |
| `merge` | non | `identity` (défaut), `join`, `sum`, `first`, `ignore` (§3.4) |
| `when` | non | une expression : la zone n'est remplie que si elle est vraie, sinon elle est `empty` |
| `onMiss` | non | que faire quand une table n'a pas de ligne (§5.2) : `todo` (défaut), `empty`, `error`, `raw` |
| `unused` | non | `true` quand le bon déclare la zone sans la dessiner (règle F12) |

Une zone de portée `order` ne lit que les sources `order`, `const` ou `todo` (elle est la même sur chaque page du bon), et une zone de portée `total` n'a qu'une source `sum` ou `count`, qu'aucune autre portée ne peut employer ; le schéma vérifie les deux. Un identifiant de zone est un mot en minuscules avec des `_` simples (jamais deux de suite) : le nom du champ PDF en est dérivé (§10.2).

### 4.2 Sources

| Source | Valeur | État obtenu |
|---|---|---|
| `{ "order": "<chemin>" }` | un membre de la commande, parmi les chemins listés ci-dessous | `filled`, ou `empty` si absent |
| `{ "item": "mark" \| "quantity" \| "line" \| "product" \| "orderCode" }` | un champ de l'article de l'unité | idem |
| `{ "value": "<propriété>", "as"?: "id" \| "label" }` | la valeur choisie (`as: id`, le défaut) ou son libellé dans la langue de la demande | `filled`, ou `empty` si la propriété n'est pas visible ou n'a pas de valeur |
| `{ "table": id, "key": nom ou liste de noms, "column"?: nom }` | une colonne d'une table (§5) | `filled` ; sans ligne : selon `onMiss` |
| `{ "expr": "<expression>" }` | une expression de la partie 1 §8 sur l'unité (`width - 10`) | `filled`, ou `empty` (`expr-null`) si elle donne `null` |
| `{ "check": "<expression>" }` | un booléen, pour une case à cocher | `filled` avec `true` ou `false` |
| `{ "const": "<texte>" }` | un texte fixe du bon | `filled` |
| `{ "todo": "<consigne>" }` | rien : un champ « à préciser » | `todo` (`empty` si `when` est faux) |
| `{ "sum" \| "count": "<zone>", "over"?: "form" \| "sheet" }` | un total sur les entrées ; `scope` DOIT être `total` | `filled` |

Une valeur numérique est écrite dans le plan comme une chaîne décimale sous sa forme la plus courte (`"1200"`, `"0.5"`), sans exposant, sans séparateur de milliers et avec `.` comme séparateur ; une somme est exacte (partie 1 §2.2). Une zone de type `check` a une source `check` et aucune autre, et une zone de type `choice` a une source `value` ; un validateur refuse toute autre source (règle F4).

Le `path` d'une source `order` appartient à une **liste fermée**, pour qu'aucun montant de la commande ne puisse atteindre un bon (règle F10) :

- `order.id`, `order.date`, `order.reference`, `order.requestedDelivery`, `order.comment`, `order.market` ;
- `supplier.id`, `tariff.id`, `tariff.version` ;
- `dealer.id`, `dealer.name`, `dealer.account`, `dealer.contact.name`, `dealer.contact.email`, `dealer.contact.phone` ;
- `delivery.name`, `delivery.address.lines`, `delivery.address.postalCode`, `delivery.address.city`, `delivery.address.country`, `delivery.contact.name`, `delivery.contact.email`, `delivery.contact.phone`, `delivery.instructions` ;
- un membre d'extension `order.x-…`, `dealer.x-…` ou `delivery.x-…` (un seul nom de lettres, chiffres, `_` et `-` après le point), quand la commande le porte.

Le schéma et `validate` refusent tout autre chemin (règle F10). Une liste de textes (`delivery.address.lines`) est écrite jointe avec `, ` ; un membre qui est un objet ne donne pas de valeur.

Une autre zone du même bon, une fiche de porte :

<!-- check: mapping name="door-sheet" -->
```json
{
  "form": "door-sheet",
  "slots": {
    "ref": { "scope": "order", "type": "text", "from": { "order": "order.reference" } },
    "mark": { "scope": "entry", "type": "text", "from": { "item": "mark" } },
    "qty": { "scope": "entry", "type": "number", "from": { "item": "quantity" } },
    "width": { "scope": "entry", "type": "number", "from": { "value": "width" } },
    "width_fab": { "scope": "entry", "type": "number", "from": { "expr": "width - 10" } },
    "hand": { "scope": "entry", "type": "choice", "from": { "value": "hand" } },
    "has_fanlight": { "scope": "entry", "type": "check", "from": { "check": "fanlight == 'yes'" } },
    "lock": { "scope": "entry", "type": "text", "from": { "table": "lock_code", "key": ["lock"], "column": "code" } },
    "barrel_ref": { "scope": "entry", "type": "text", "from": { "todo": "Barrel reference to specify" } }
  }
}
```

---

## 5. Tables de correspondance

### 5.1 Format

Une table de `factory/tables/` est une table `rows` de la partie 1 §7.2 avec trois extensions qui n'existent qu'ici. Elle est déclarative : une personne ou un tableur l'édite sans écrire de code. Elle est validée par `schemas/0.3/factory-table.schema.json`, et déclarée dans `tables` du manifeste.

<!-- check: table name="glass_code" -->
```json
{
  "type": "rows",
  "id": "glass_code",
  "label": { "en": "Glazing codes" },
  "columns": [
    { "id": "glass", "type": "text" },
    { "id": "code", "type": "text" },
    { "id": "label", "type": "text" }
  ],
  "key": ["glass"],
  "rows": [
    ["dg_4_16_4", "D1", "Double glazing 4/16/4"],
    ["dg_4_16_4s", "D2", "Double glazing 4/16/4, low emissivity"],
    ["tg_4_12_4_12_4", "T1", "Triple glazing"]
  ]
}
```

1. **`key` est une liste**, pour que la clé puisse être composite : `["lock", "door_type"]`.
2. **Une cellule de clé PEUT valoir `"*"`** (n'importe quelle valeur). Les lignes sont essayées **dans l'ordre** et la première qui convient gagne : le cas particulier s'écrit avant le cas général. Une cellule de clé `null` correspond à une propriété sans valeur.
3. **Une colonne de clé numérique PEUT porter `"lookup": "ceil" | "floor" | "exact"`** (défaut `exact`) comme un axe de grille (partie 1 §7.1) : une table de tranches est une table comme les autres. `ceil` et `floor` ne sont permis que sur une colonne de type `number`, et le schéma le vérifie.

<!-- check: table name="composite" -->
```json
{ "type": "rows", "id": "pack_code",
  "columns": [ { "id": "lock", "type": "text" }, { "id": "door_type", "type": "text" }, { "id": "code", "type": "text" } ],
  "key": ["lock", "door_type"],
  "rows": [ ["multi_5", "*", "S5"], ["multi_3", "single", "S3"], ["multi_3", "*", "S3D"] ] }
```

<!-- check: table name="ranges" -->
```json
{ "type": "rows", "id": "width_class",
  "columns": [ { "id": "width", "type": "number", "lookup": "ceil" }, { "id": "size", "type": "text" } ],
  "key": ["width"],
  "rows": [ [1000, "S"], [1500, "M"], [2500, "L"] ] }
```

**Les clés sont des identifiants de valeurs** du tarif (`white_9016`), jamais des libellés : un libellé change avec la langue, un identifiant non (partie 1 §2.1, §2.3).

### 5.2 Emploi, absence et complétude

- Une source `{ "table", "key", "column" }` lit les propriétés nommées dans `key` **de l'unité**, dans l'ordre des colonnes de clé de la table, et donne la colonne `column` (défaut `code`) de la première ligne qui convient.
- **Pas de ligne** : `onMiss`. `todo` (défaut) laisse la zone vide et signalée (`reason: table-miss`, dans `todo` du plan) ; `empty` la laisse vide sans signal ; `raw` écrit l'identifiant de la valeur (avec une clé composite, les identifiants des valeurs de clé joints par `/`, un `null` comme texte vide), avec une origine `choice` qui nomme la première propriété de `key` et l'identifiant de sa valeur ; quand il n'y a pas de valeur à écrire, c'est-à-dire quand la valeur de cette première propriété est `null`, la cellule est `empty` avec `reason: no-value`, comme pour une source `value` sans valeur ; `error` est une erreur visible qui fait échouer le contrôle (§11.1).
- **Complétude statique** (règle F6). Le tarif est dans le paquet, donc un validateur peut lire les valeurs possibles de chaque propriété qu'un bon sert. Pour chaque zone à table, il liste les valeurs sans ligne (`uncovered`) et les lignes qui visent une valeur qui n'existe plus (`stale`). Une ligne `stale` est une **violation** : une valeur renommée dans le tarif casse la table. Les valeurs `uncovered` sont seulement signalées : à l'usage la cellule sera `todo`, et les auteurs les voient.

### 5.3 Ce que le script garde

Une table ne couvre pas : (1) une valeur qui dépend de **plusieurs propriétés de façon non tabulaire** (un code qui change quand une surface dépasse un seuil et qu'une option est présente) ; (2) une valeur qui dépend **d'autres unités** (le nombre total de vantaux d'une commande reporté sur une fiche) ; (3) un **routage** que `serves` et `when` ne savent pas dire ; (4) l'**éclatement** d'une unité en plusieurs entrées (une porte à deux vantaux sur deux lignes), non offert en 0.3 (§13). Règle de conception : ce qu'une table ou une expression peut dire DOIT être dit ainsi ; un script n'est pas un moyen de contourner une table. Un validateur ne peut pas l'imposer, mais l'effet d'un script est toujours visible dans le plan (§6.3, §6.2).

---

## 6. Le plan

### 6.1 Rôle

Le **plan** est un document JSON qui dit, sans rien dessiner, quels bons sont retenus pour quelles unités, combien de pages, quelles lignes, la valeur de chaque zone et **d'où vient chaque valeur**. Il est le contrat entre le planificateur et tout moteur de rendu. Il ne dépend d'aucune bibliothèque PDF ni d'aucune mise en page ; un gabarit le lit, rien d'autre.

Le plan est une fonction pure de trois entrées : **`plan = f(commande, paquet, demande)`**. Le plan recopie la demande, de sorte que le rejouer exige exactement ces trois entrées. Il est validé par `schemas/0.3/factory-plan.schema.json`. Un plan est pour **une commande** ; un lien entre commandes est hors du format.

### 6.2 Forme

```
plan
  factory            "0.3"
  order              { id, sha256 }              sha256 of the order in canonical form (§6.6)
  package            { tariff { id, version, sha256? }, factory { id, version } }
  request            { locale, generatedOn?, documents }
  forms[]            the forms kept, in the order of the manifest (an annex after its form)
    form             the id of the form
    layout           "table" | "sheet"
    paper            a paper token (Part 3 §8.1)
    units[]          the paths of the units served
    selected         { serves?, when?, follows? }: why this form
    slots            { <slot>: { type, scope, label? } }: the catalogue of the slots (copy of mapping.json)
    common           { <slot>: CELL }            the slots of scope "order" (the same on every page)
    sheets[]
      n, of          the rank of the page IN THIS FORM and the number of pages of this form
      entries[]      { units[], cells { <slot>: CELL } }
      blank          the number of blank lines to add (table, last page)
      totals         { <slot>: CELL }            the slots of scope "total"
  documents[]        { id, forms[] }             how the forms are grouped in files
  unserved[]         { unit, product, reason }   reason: no-form | not-selected
  todo[]             { form, unit?, slot, hint?, reason }   the flat list of the cells to complete
  scripts[]          { script, ops, rejected[], log[], failed? }
  summary            { forms, sheets, entries, cells, todo, unserved }
```

`unserved` donne `no-form` quand aucun bon ne sert le produit, et `not-selected` quand un bon le sert et que son `when` est faux. `summary.cells` compte les cellules de `common`, de `entries` et de `totals`. `scripts` vaut `[]` quand le module n'en a pas ; `ops` est le nombre d'opérations que le script a renvoyées et `failed` est présent quand le script a échoué (§7.4).

**Ce qui remplit chaque membre.** Deux planificateurs ne s'accordent que s'ils remplissent ces membres de la même façon, puisque tous sont comparés sauf ceux du §6.6.

- `order.id` est `order.id` du document de commande. `package.tariff.id` et `version` sont ceux du tarif ; `package.tariff.sha256` est le SHA-256, en hexadécimal minuscule, des octets du `manifest.json` du paquet (l'empreinte de la partie 2 §2, pas celle de `target.sha256`, §3.1). Un planificateur qui lit un paquet depuis ses fichiers DOIT l'écrire. `package.factory.id` et `version` sont ceux de `factory/manifest.json`.
- `request` porte `locale` (par défaut `defaultLocale` du module) et `documents` (par défaut `output.documents`, sinon `one`), et `generatedOn` seulement quand il a été donné.
- **Ordre des unités**, employé partout ci-dessous : par `line` de la commande ; chaque article est suivi de ses instances, en profondeur d'abord, dans l'ordre de `result.components[]` et de leurs `instances[]`.
- `forms[]` contient les bons qui ont au moins une unité. Chaque bon qui n'est pas une annexe vient dans l'ordre du manifeste, suivi aussitôt de ses annexes, dans l'ordre du manifeste, chacune suivie des siennes. Une annexe dont le bon suivi n'est pas dans le plan n'est pas dans le plan. `units[]` est dans l'ordre des unités, sans répétition.
- `slots` liste toutes les zones du mapping, les `unused` comprises. `common` a une cellule pour chaque zone de portée `order`, et chaque entrée une cellule pour chaque zone de portée `entry`. `totals` a les cellules des totaux que porte la page (§6.4) ; le membre est absent quand il n'y en a pas. `blank` est toujours présent, 0 pour un `sheet`.
- `documents[]` : avec `documents: one`, un seul document dont l'`id` est `all` et dont les `forms` sont les identifiants de `forms[]`, dans le même ordre (aucun document quand il n'y a aucun bon) ; avec `per-form`, un document par entrée de `forms[]`, dans le même ordre, dont l'`id` est l'identifiant du bon.
- `unserved[]` est dans l'ordre des unités. La `reason` est `not-selected` quand un bon qui n'est pas une annexe sert l'unité (`serves` et `level`) et que son `when` est faux pour elle, `no-form` dans tous les autres cas.
- `todo[]` a une entrée pour chaque cellule dont le `state` est `todo` : bon par bon dans l'ordre de `forms[]` ; dans un bon, d'abord les cellules de `common`, puis page par page et entrée par entrée ; parmi les cellules de `common` ou d'une entrée, dans l'ordre des zones de `mapping.json`. Une cellule de `common` est listée une fois et n'a pas d'`unit` ; l'`unit` d'une cellule d'entrée est la première de ses `units`. `form`, `slot` et `reason` sont ceux de la cellule.
- `scripts[]` a une entrée pour chaque script que le planificateur a exécuté ou n'a pas pu exécuter : le répartiteur d'abord, puis les scripts de bon des bons qui ont des unités, dans l'ordre de `forms` dans le manifeste (pas celui du plan). `ops` vaut 0 quand le script a échoué. `rejected[]` est dans l'ordre des opérations, `op` étant le rang de l'opération à partir de 0, comme dans une origine `script`. Quand plusieurs raisons s'appliquent à une opération, la première de celles-ci est donnée : un nom qui n'est pas une opération (`wrong-type`), `no-right`, `outside-form`, une opération mal formée (`wrong-type`), `unknown-target`, une valeur du mauvais type (`wrong-type`).
- `summary` : `forms`, `sheets` (les pages de tous les bons) et `entries` comptent ceux de `forms[]` ; `todo` et `unserved` sont les longueurs des deux listes.

### 6.3 Cellules et origines

Une **cellule** est :

```
CELL = { "state": "filled" | "empty" | "todo",
         "value": text | boolean | null,
         "origin": ORIGIN,
         "reason": "no-value" | "table-miss" | "source-todo" | "script-flag" | "expr-null",   // empty or todo only
         "hint": text,                                                                       // todo only
         "error": "table-miss" | "expr-error" }                                              // a visible error only
```

- `filled` : la source donne la valeur. Une cellule d'une zone `check` vaut `true` ou `false` ; toute autre valeur est un texte (un nombre est une chaîne décimale).
- `empty` : la source n'a pas de valeur et c'est normal (une option non choisie) : le champ reste vide et n'est **pas signalé**.
- `todo` : une personne doit la compléter : le champ reste vide et est **signalé** dans `todo[]`, dans le PDF (surlignage) et dans le rapport.

Les **origines** forment une liste fermée. `origin.kind` est l'un de :

| `kind` | Membres | Quand |
|---|---|---|
| `order` | `path` dans la commande (`dealer.name`) | un en-tête |
| `item` | `field` (`mark`, `quantity`, `line`, `product`, `orderCode`), `units`, `merge`? | un repère, une quantité |
| `choice` | `unit`, `property`, `valueId` (la valeur choisie, comme dans `result.properties`), `test`? (l'expression d'un `check`) | une valeur recopiée, une case cochée |
| `table` | `table`, `key` (un objet des clés), `column`, `unit`, `row`? | un code tiré d'une table |
| `calc` | `expr`, `inputs` (les valeurs lues), `unit` | un calcul |
| `total` | `aggregate` (`sum`, `count`), `slot`, `over` | un total |
| `const` | aucun | un texte fixe du bon |
| `script` | `script` (l'identifiant), `op` (le rang de l'opération), `why` | posé par un script |
| `none` | aucun | `empty` et `todo` sans source |

Une case est une cellule d'une zone de type `check` dont `value` vaut `true` ou `false` : `true` seulement quand l'expression de sa source `check` donne `true`. Son origine est `choice` ou `calc`, selon cette règle. On prend les noms que l'expression lit et on garde ceux qui sont des **propriétés de l'unité elle-même** (un identifiant de `result.properties` de l'unité ; `quantity`, `market`, `item.…`, `parent.…` et les noms de composants n'en sont pas). S'il reste exactement **une** propriété, lue autant de fois que ce soit, et que sa valeur n'est pas `null`, l'origine est `choice` : `unit`, `property`, `valueId` (sa valeur) et `test` (l'expression). Sinon (aucune propriété, plusieurs, ou une valeur `null`) l'origine est `calc` : `expr`, `inputs`, `unit`. Une source `expr` donne toujours `calc`.

Le `reason` et l'`origin` d'une cellule qui n'est pas `filled` sont : un `when` qui n'est pas vrai, `no-value` avec `none` (un `when` qui ne peut pas être évalué : `expr-null` avec `none` et `error: expr-error`) ; une source `order`, `item` ou `value` sans valeur, `no-value` avec `none` ; une expression qui donne `null` ou ne peut pas être évaluée, `expr-null` avec `calc` (et `error: expr-error` dans le second cas) ; une table sans ligne, ou avec une ligne dont la colonne est vide, `table-miss` avec `table` ; une source `todo`, `source-todo` avec `none` ; une opération `todo` d'un script, `script-flag` avec `script`. Un groupe de choix est une cellule d'une zone de type `choice` dont `value` est la valeur retenue : le gabarit dessine N cases et coche celle qui est égale (`pick`, §8.4).

**Valeurs et membres.** `value` et tous les membres d'`origin` sont comparés ; ils s'écrivent donc ainsi :

- un texte par langue (`const`, `todo`, le libellé de `as: label`) se résout comme un libellé de la partie 1 §2.3 dans `request.locale`, la `defaultLocale` du module tenant lieu de langue par défaut pour un texte du module ;
- `sum` additionne les cellules `filled` de la zone qui sont des nombres, et `count` compte les cellules `filled`, une case seulement quand elle vaut `true` ; un total ne prend pas de `when` ;
- dans une entrée fusionnée, quand un `join` ou un `sum` n'a aucune cellule `filled`, ou qu'un `sum` rencontre une valeur qui n'est pas un nombre, la cellule est celle de la première unité, sans `merge` ;
- dans une origine `table`, `key` donne chaque nom de la clé avec la valeur de la propriété telle qu'elle est dans `result.properties` (un nombre reste un nombre), `null` quand il n'y en a pas ;
- l'`expr` d'une origine `calc` et le `test` d'une origine `choice` sont l'expression telle que le mapping l'écrit ; `valueId` est la valeur en texte (un nombre en chaîne décimale).

### 6.4 Pagination et ordre

- `table` : les entrées sont rangées comme le dit le §3.4 et découpées par `perPage`. La page `n` de `of` recommence à 1 **pour chaque bon** (c'est le numéro de page du bon, non du PDF d'ensemble). Les cellules d'en-tête (`common`) sont répétées sur chaque page. Les totaux sont ceux de la dernière page (`over: form`), ou de chaque page (`over: sheet`).
- `sheet` : une fiche, c'est-à-dire une page, par entrée ; `of` est le nombre de fiches du bon. Une fiche est une page du PDF : une fiche qui ne tient pas dans son papier est une erreur visible du contrôle (§11.1).
- `blank` : sur la dernière page d'un `table` avec `blank: fill`, `perPage` moins le nombre d'entrées de la page ; sur les autres pages 0. Les lignes vides ne sont **pas écrites une à une** dans le plan, seul leur nombre l'est : le moteur de rendu crée des champs vides et modifiables.
- Avec 13 entrées distinctes et `perPage: 12`, le plan contient deux `sheets` : la seconde a la 13e entrée et `blank: 11`. Plusieurs bons sont fusionnés dans un même PDF, et les champs PDF de chaque page restent uniques (§10.2).

### 6.5 Demande

`locale` (la langue des bons, parmi `locales`), `generatedOn` (une date ISO, facultative : la seule façon d'avoir une date dans un bon, sinon `order.date`), `documents` (`one` ou `per-form`, par défaut celui de `output`). `options` est réservé. Ces valeurs entrent dans le plan et dans son empreinte ; un planificateur n'ajoute jamais l'heure de lui-même.

### 6.6 Forme canonique et empreinte

Un plan est écrit en JSON canonique (RFC 8785). Son `sha256` est le SHA-256, en hexadécimal minuscule, de sa forme canonique en UTF-8 ; le plan ne porte pas sa propre empreinte, le rapport la porte (§11.2). Le `sha256` de la commande est celui de la forme canonique du document de commande de la même façon.

**Forme comparable.** L'empreinte identifie un fichier : elle prouve que deux fichiers sont les mêmes, non que deux programmes sont d'accord. Deux plans sont **équivalents** quand leurs formes comparables ont le même JSON canonique. La **forme comparable** d'un plan est le plan sans ces membres, qui sont des textes destinés à une personne ou des détails de diagnostic, et seulement ceux-là, à ces places :

- `selected` de chaque entrée de `forms[]` ;
- `label` de chaque zone de `forms[].slots` ;
- `hint` de toute cellule (`common`, `sheets[].entries[].cells`, `sheets[].totals`) et de chaque entrée de `todo[]` ;
- `inputs` et `row` de l'`origin` de toute cellule ;
- `log` de chaque entrée de `scripts[]`.

Tout le reste est comparé, dont, pour chaque cellule, `state`, `value`, `reason`, `error` et `origin`. Un membre du même nom ailleurs (une propriété `hint` dans la `key` d'une origine de table) est comparé.

Un même programme donne, pour les mêmes entrées, le même plan octet pour octet. Deux planificateurs conformes donnent des plans équivalents.

### 6.7 Un exemple

La commande a quatre articles : trois fenêtres (lignes 1 à 3, produit `win_pvc_reno_2v`, 1200 × 1400, blanc ; les deux premières ont le verre `dg_4_16_4`, la troisième `dg_acoustic_44_2`, que la table `glass_code` ne connaît pas) et une porte d'entrée (ligne 4, `door_entry_alu`, 900 × 2150, main gauche, serrure multipoints, imposte). Les unités 1 et 2 sont identiques sur chaque zone d'identité : elles sont **fusionnées** en une entrée de quantité 2, avec les repères joints. L'unité 3 a un verre qui n'est pas dans la table : sa cellule est `todo`. La porte est servie par `door-sheet} et, comme `fanlight != 'none'`, par son annexe.

<!-- check: plan -->
```json
{
  "factory": "0.3",
  "order": { "id": "D-2026-00417", "sha256": "0b03499fc87c53619f779db2ae7738325490b8decf7e2ce716b7d062dc41a218" },
  "package": {
    "tariff": { "id": "demo_windows", "version": "2026.1", "sha256": "3ccdda7a1b2e49ac89fa9d73c2b12a0e1de2444f9089c74a7491dd7613ea0aea" },
    "factory": { "id": "demo-windows-factory", "version": "1.0.0" }
  },
  "request": { "locale": "en", "generatedOn": "2026-12-18", "documents": "one" },
  "forms": [
    { "form": "window-reno", "layout": "table", "paper": "A4-landscape",
      "units": ["1", "2", "3"],
      "selected": { "serves": "product win_pvc_reno_2v" },
      "slots": {
        "customer": { "type": "text", "scope": "order" }, "ref": { "type": "text", "scope": "order" },
        "mark": { "type": "text", "scope": "entry" }, "qty": { "type": "number", "scope": "entry" },
        "width": { "type": "number", "scope": "entry" }, "height": { "type": "number", "scope": "entry" },
        "colour": { "type": "text", "scope": "entry" }, "glass": { "type": "text", "scope": "entry" },
        "ral": { "type": "text", "scope": "entry" },
        "qty_total": { "type": "number", "scope": "total" }
      },
      "common": {
        "customer": { "state": "filled", "value": "Northern Shutters", "origin": { "kind": "order", "path": "dealer.name" } },
        "ref": { "state": "filled", "value": "Smith site", "origin": { "kind": "order", "path": "order.reference" } }
      },
      "sheets": [
        { "n": 1, "of": 1, "blank": 10,
          "entries": [
            { "units": ["1", "2"],
              "cells": {
                "mark": { "state": "filled", "value": "Living room, Bedroom 1", "origin": { "kind": "item", "field": "mark", "units": ["1", "2"], "merge": "join" } },
                "qty": { "state": "filled", "value": "2", "origin": { "kind": "item", "field": "quantity", "units": ["1", "2"], "merge": "sum" } },
                "width": { "state": "filled", "value": "1200", "origin": { "kind": "choice", "unit": "1", "property": "width", "valueId": "1200" } },
                "height": { "state": "filled", "value": "1400", "origin": { "kind": "choice", "unit": "1", "property": "height", "valueId": "1400" } },
                "colour": { "state": "filled", "value": "B", "origin": { "kind": "table", "table": "colour_code", "key": { "colour": "white_9016" }, "column": "code", "unit": "1" } },
                "glass": { "state": "filled", "value": "D1", "origin": { "kind": "table", "table": "glass_code", "key": { "glass": "dg_4_16_4" }, "column": "code", "unit": "1" } },
                "ral": { "state": "empty", "value": null, "reason": "no-value", "origin": { "kind": "none" } }
              } },
            { "units": ["3"],
              "cells": {
                "mark": { "state": "filled", "value": "Office", "origin": { "kind": "item", "field": "mark", "units": ["3"] } },
                "qty": { "state": "filled", "value": "1", "origin": { "kind": "item", "field": "quantity", "units": ["3"] } },
                "width": { "state": "filled", "value": "1200", "origin": { "kind": "choice", "unit": "3", "property": "width", "valueId": "1200" } },
                "height": { "state": "filled", "value": "1400", "origin": { "kind": "choice", "unit": "3", "property": "height", "valueId": "1400" } },
                "colour": { "state": "filled", "value": "B", "origin": { "kind": "table", "table": "colour_code", "key": { "colour": "white_9016" }, "column": "code", "unit": "3" } },
                "glass": { "state": "todo", "value": null, "reason": "table-miss", "hint": "glass dg_acoustic_44_2 is not in the table glass_code",
                           "origin": { "kind": "table", "table": "glass_code", "key": { "glass": "dg_acoustic_44_2" }, "column": "code", "unit": "3" } },
                "ral": { "state": "empty", "value": null, "reason": "no-value", "origin": { "kind": "none" } }
              } }
          ],
          "totals": { "qty_total": { "state": "filled", "value": "3", "origin": { "kind": "total", "aggregate": "sum", "slot": "qty", "over": "form" } } } }
      ] },
    { "form": "door-sheet", "layout": "sheet", "paper": "A4-portrait",
      "units": ["4"],
      "selected": { "serves": "range doors" },
      "slots": {
        "ref": { "type": "text", "scope": "order" },
        "mark": { "type": "text", "scope": "entry" }, "qty": { "type": "number", "scope": "entry" },
        "width": { "type": "number", "scope": "entry" }, "width_fab": { "type": "number", "scope": "entry" },
        "hand": { "type": "choice", "scope": "entry" }, "has_fanlight": { "type": "check", "scope": "entry" },
        "lock": { "type": "text", "scope": "entry" }, "barrel_ref": { "type": "text", "scope": "entry" }
      },
      "common": {
        "ref": { "state": "filled", "value": "Smith site", "origin": { "kind": "order", "path": "order.reference" } }
      },
      "sheets": [
        { "n": 1, "of": 1, "blank": 0,
          "entries": [
            { "units": ["4"],
              "cells": {
                "mark": { "state": "filled", "value": "Entrance", "origin": { "kind": "item", "field": "mark", "units": ["4"] } },
                "qty": { "state": "filled", "value": "1", "origin": { "kind": "item", "field": "quantity", "units": ["4"] } },
                "width": { "state": "filled", "value": "900", "origin": { "kind": "choice", "unit": "4", "property": "width", "valueId": "900" } },
                "width_fab": { "state": "filled", "value": "890", "origin": { "kind": "calc", "expr": "width - 10", "inputs": { "width": 900 }, "unit": "4" } },
                "hand": { "state": "filled", "value": "left", "origin": { "kind": "choice", "unit": "4", "property": "hand", "valueId": "left" } },
                "has_fanlight": { "state": "filled", "value": true, "origin": { "kind": "choice", "unit": "4", "property": "fanlight", "valueId": "yes", "test": "fanlight == 'yes'" } },
                "lock": { "state": "filled", "value": "S5", "origin": { "kind": "table", "table": "lock_code", "key": { "lock": "multi_5" }, "column": "code", "unit": "4" } },
                "barrel_ref": { "state": "todo", "value": null, "reason": "source-todo", "hint": "Barrel reference to specify", "origin": { "kind": "none" } }
              } }
          ] }
      ] },
    { "form": "door-fanlight", "layout": "sheet", "paper": "A4-portrait",
      "units": ["4"],
      "selected": { "follows": "door-sheet", "when": "fanlight != 'none'" },
      "slots": {
        "ref": { "type": "text", "scope": "order" },
        "fl_height": { "type": "number", "scope": "entry" }
      },
      "common": {
        "ref": { "state": "filled", "value": "Smith site", "origin": { "kind": "order", "path": "order.reference" } }
      },
      "sheets": [
        { "n": 1, "of": 1, "blank": 0,
          "entries": [
            { "units": ["4"],
              "cells": {
                "fl_height": { "state": "filled", "value": "400", "origin": { "kind": "choice", "unit": "4", "property": "fanlight_height", "valueId": "400" } }
              } }
          ] }
      ] }
  ],
  "documents": [ { "id": "all", "forms": ["window-reno", "door-sheet", "door-fanlight"] } ],
  "unserved": [],
  "todo": [
    { "form": "window-reno", "unit": "3", "slot": "glass", "reason": "table-miss", "hint": "glass dg_acoustic_44_2 is not in the table glass_code" },
    { "form": "door-sheet", "unit": "4", "slot": "barrel_ref", "reason": "source-todo", "hint": "Barrel reference to specify" }
  ],
  "scripts": [],
  "summary": { "forms": 3, "sheets": 3, "entries": 4, "cells": 28, "todo": 2, "unserved": 0 }
}
```

Le moteur de rendu dessine `hand` en deux cases radio dont `left` est cochée (`pick`), `has_fanlight` en case cochée (`tick`), et `barrel_ref` en champ vide, surligné et modifiable.

---

## 7. Le répartiteur et les scripts

### 7.1 Rôles et déclaration

`scripts` du manifeste déclare chaque script : `id`, `role`, `path` (un fichier de `factory/scripts/`), `rights` (§3.6) et, pour un script de bon, `form`. Il y a deux rôles : `dispatcher` (au plus un dans le module) et `form` (au plus un par bon). Le rôle `item` est réservé (§13). Le répartiteur décide **quels bons** servent quelles unités, au-delà des déclarations du manifeste ; un script de bon pose des valeurs et des signaux **dans son bon seulement**.

<!-- check: scripts -->
```json
[
  { "id": "dispatcher", "role": "dispatcher", "path": "scripts/dispatch.js", "rights": ["order.read", "tariff.read", "plan.route"] },
  { "id": "door_fill", "role": "form", "form": "door-sheet", "path": "scripts/door.js", "rights": ["order.read", "plan.fill"] }
]
```

Un script est un module ECMAScript 2022 avec **un export par défaut** : `export default function (input, api) { … return { ops, log? } }`. Il n'a aucun `import` : une bibliothèque est incorporée dans le fichier (`libs`, §7.6). Il est synchrone. Ce qu'une table ou une expression sait dire NE DOIT PAS être dit par un script (§5.3).

### 7.2 Entrée

Tout est passé **gelé en profondeur** (écrire est une erreur) :

```
input = {
  factory:  "0.3",
  role:     "dispatcher" | "form",
  form?:    the id of the form                   (role form)
  request:  { locale, generatedOn?, documents },
  order:    the order without amounts (below)    (read only; needs order.read)
  units:    [ { path, product, range, line, mark, quantity, parent?: path,
                values:  { <property>: value | null },     // result.properties[].value, null if not visible
                visible: { <property>: boolean } } ],
  tariff:   the object `tariff` of Part 3 §5.5: id, version, label, ranges, products, without prices   (needs tariff.read)
  plan:     the plan as it stands (forms, entries, cells), read only
}
api = {
  table(id, keyObject, column?) -> value | null      // the rule of §5.2, without onMiss
  expr(text, unitPath)          -> value | null      // an expression of Part 1 §8 in the scope of the unit (§3.3)
  label(productId | "prop.valueId", locale?) -> text | null
}
```

La **commande sans montant** est le document de commande (partie 2 §2) sans ces membres : `basket`, `purchaseTotal` et `agreements` à sa racine ; et `lines`, `unitTotal`, `total`, `eco` et `steps` dans le `result` de chaque article et, récursivement, de chaque instance de chaque composant. Tout autre membre est donné tel quel. Un script ne reçoit donc aucun prix, et il n'est pas un moyen d'en calculer un (règle F10).

### 7.3 Sortie : des opérations, pas un plan

```
output = { ops: [ OP … ], log?: [ text … ] }      log: at most 100 lines of 1 000 characters, put in the report
OP = { op: "add-form",  form, units: [paths], why }       // right plan.route
   | { op: "drop-form", form, units?: [paths], why }      // right plan.route
   | { op: "set",  form, unit, slot, value, why }         // right plan.fill: state filled, origin { kind: "script", script, op, why }
   | { op: "todo", form, unit?, slot, hint, why }         // right plan.fill
```

Les opérations sont appliquées **dans l'ordre**. Une opération hors des droits du script, hors de son bon (un script de bon ne touche que son propre bon), visant une zone, un bon ou une unité qui n'existe pas, ou portant une valeur du mauvais type, est **rejetée** : elle ne change pas le plan, elle est listée dans `rejected` de `plan.scripts[]` avec sa raison (`no-right`, `outside-form`, `unknown-target`, `wrong-type`) et elle fait échouer le contrôle (règle F8). La `hint` d'une opération `todo` et le `why` de chaque opération sont des textes de 1 à 200 caractères (le schéma le vérifie). Un script ne peut ni supprimer une zone, ni changer la règle de lignes, ni écrire du HTML ou un chemin de fichier : sa seule prise sur le document est le plan.

<!-- check: script-output name="dispatch" -->
```json
{ "ops": [ { "op": "add-form", "form": "shutter-box", "units": ["2"], "why": "box is not integrated" } ],
  "log": ["unit 2: box is not integrated"] }
```

<!-- check: script-output name="fill" -->
```json
{ "ops": [
    { "op": "set", "form": "door-sheet", "unit": "4", "slot": "barrel_ref", "value": "CYL-30/35", "why": "barrel length from the door thickness" },
    { "op": "todo", "form": "door-sheet", "unit": "4", "slot": "lock", "hint": "Lock to confirm with the customer", "why": "lock not in the order" }
  ] }
```

Un répartiteur (fictif) :

```js
// scripts/dispatch.js: adds the form "shutter-box" to every shutter whose box is not integrated
export default function dispatch(input) {
  const ops = [];
  for (const u of input.units) {
    if (u.product === "shutter_roller" && u.values.box !== "integrated") {
      ops.push({ op: "add-form", form: "shutter-box", units: [u.path], why: "box is not integrated" });
    }
  }
  return { ops };
}
```

### 7.4 Le bac à sable, et l'échec

Un script s'exécute dans un domaine qui ne lui donne que ses arguments et ce qui suit.

- **Présents** : le langage standard (`Object`, `Array`, `Map`, `Set`, `JSON`, `Math` **sans `random`**, `String`, `Number`, `BigInt`, `RegExp`).
- **Absents, ou levant une erreur** : `Date` (y compris `new Date()` sans argument), `Math.random`, `performance`, `crypto`, `Intl`, `toLocaleString`, `localeCompare` (leur résultat dépend de l'hôte), `eval`, `Function`, `import()`, `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts`, `setTimeout`, `setInterval`, `queueMicrotask`, `process`, `require`, et tout accès au DOM, au système de fichiers ou aux variables d'environnement.
- **Bornes** (recommandées ; un moteur de rendu PEUT les relever) : 5 s de temps, 64 Mio de mémoire, 10 000 opérations, 1 Mio de sortie, la profondeur de pile du moteur.
- **Déterminisme** : les mêmes `input` et `api` donnent la même `output` sur tout moteur de rendu. L'ordre d'itération des objets est l'ordre d'insertion, les tris sont stables. Il n'y a pas de date du jour : un bon qui doit en porter une lit `request.generatedOn`.

Cette partie définit les **effets observables**, non le mécanisme. Informatif : un interpréteur JavaScript compilé en WebAssembly, embarqué dans le navigateur comme sur le serveur, donne le même domaine aux deux endroits et rend le déterminisme vérifiable ; un Worker avec une politique qui interdit le réseau convient pour le navigateur, un processus isolé sans réseau pour le serveur, **à condition** de retirer les globaux ci-dessus.

Un script qui échoue (une exception, une borne dépassée, un global interdit) laisse le plan déclaratif tel qu'il était, ajoute `failed` (`script-failed`, `script-timeout`, `script-limit` ou `script-forbidden`) à son entrée de `scripts[]`, et est une erreur visible qui fait échouer le contrôle (§11.1). Le plan et les cellules qu'il n'a pas touchées restent exploitables.

### 7.5 La planification, dans l'ordre

Le planificateur est du calcul pur, sans DOM ni PDF : il s'exécute tel quel dans un navigateur, dans Node et dans un interpréteur embarqué, et son entrée et sa sortie sont du JSON. L'ordre des étapes fait partie du contrat :

1. **Vérifier** la commande contre le paquet : mêmes `tariff.id` et `version`, et les empreintes comme le dit la règle F11 ; appliquer les contrôles de la partie 2 §4 (le lecteur de niveau 1 est toujours disponible, car le tarif est dans le paquet). Une commande que la partie 2 §4 refuse est refusée ici aussi, non corrigée.
2. **Construire les unités** (les articles et, récursivement, les instances).
3. **Sélectionner** : pour chaque bon dans l'ordre du manifeste, les unités qui correspondent à `serves` et `level`, puis `when` ; puis les annexes (`follows`).
4. **Répartiteur** (`plan.route`), s'il y en a un.
5. **Construire une entrée par unité** et évaluer les zones (§4, tables et expressions).
6. **Scripts de bon** (`plan.fill`), dans l'ordre des bons.
7. **Regrouper** selon `entries.mode` (éclater `per-piece`, fusionner `merge-identical`).
8. **Totaux et pagination** : `blank`, `n` et `of`, `documents`.
9. **Écrire** le plan en forme canonique (§6.6).

### 7.6 Bibliothèques

`libs` (comme partie 3 §12) déclare les bibliothèques qu'un script incorpore ou qu'un gabarit emploie (un QR code, un moteur de gabarit) : un fichier du paquet, avec son `sha256`, jamais une URL. Un moteur de rendu PEUT employer sa propre bibliothèque PDF pour poser les champs : elle n'est pas dans le paquet, car elle fait partie du moteur et non du contenu (partie 3 §8.6).

---

## 8. Gabarits de bons

Un bon qui a `template` est écrit dans le langage de gabarit de la partie 3 §5 (LiquidJS restreint comme le dit la partie 3 §5.1 ; les erreurs de la partie 3 §5.6). Les fonctions de cette partie complètent l'Annexe A (catégorie *Gabarits de bons*, A.5.10). Elles lisent **le plan** : aucune ne lit la commande ni n'évalue de condition (principe 3). Le contrat CSS de la partie 3 §4.3 reçoit ces classes : `oqf-slot`, `oqf-slot--todo`, `oqf-tick`, `oqf-tick--on`, `oqf-pick`, `oqf-rows`, `oqf-row`, `oqf-row--blank`, `oqf-codes`, `oqf-codes__item`.

### 8.1 Ce que reçoit un gabarit de bon

Les variables de la partie 3 §5.5 s'appliquent, avec ces différences. Un bon ne porte **aucun montant** : `market`, `tax` et `report` (qui donnent le marché, la TVA affichée et les erreurs d'un document de prix) n'existent donc pas ici, non plus que `price` et `matrix`, ni les variables qui nomment un modèle ou un choix (`model`, `scope`, `range`, `product`, `selection`, `page`, `meta`). Un bon reçoit `settings` (ses propres réglages, partie 3 §4), `theme`, `show`, `footer`, `logo` et `format` (membres de ses réglages), `lang` et `locale` (la langue de la demande), `paper` (le papier du bon, §3.5 : `w`, `h` et `margin` en mm, et `css`) et `data` (les fichiers `factory/data/*.json`, par nom sans extension). Puis :

| Variable | Contenu |
|---|---|
| `form` | l'entrée du bon dans le plan (`form.form`, `form.layout`, `form.slots`, …) |
| `sheet` | la page courante : `sheet.n`, `sheet.of`, `sheet.blank`, `sheet.entries` |
| `entry` | l'entrée courante (pour `layout: sheet` ; dans `rows`, l'entrée de la ligne, nulle pour une ligne vide) |
| `common`, `totals` | les cellules d'en-tête et de totaux de la page courante |
| `plan`, `order` | le plan entier, et la commande sans montant (§7.2) (droit `order.read`) |
| `tariff` | l'objet `tariff` de la partie 3 §5.5, qui ne porte aucun montant (droit `tariff.read`) |

Une variable des deux dernières lignes n'existe **que** pour un bon qui déclare le droit (§3.6) : sans lui, le nom est indéfini dans le gabarit et se lit comme vide. Les droits sont ceux du bon, non ceux d'un autre bon du même document.

### 8.2 `slot`

`slot` (alias français `zone`, droit `forms.fill`) écrit la valeur d'une zone comme **un champ de formulaire** dont la valeur initiale est celle du plan. Dans `rows`, c'est la cellule de la ligne courante ; ailleurs, c'est `common`, `totals` ou, pour une `sheet`, l'entrée courante. Un champ est **modifiable par défaut** : le bon aide, il ne finalise pas. Ses paramètres sont `name` (alias `nom`, la zone, première valeur), `w` et `h` en mm (20 et 7 par défaut), `type` (`text`, `number`, `textarea` ; par défaut le type de la zone) et `readonly`.

Elle écrit le `span` de `field` (partie 3 §11.3) avec `data-oqf-field` portant le **nom dérivé** (§10.2), `data-slot` et `data-state`. Une cellule `todo` donne un champ vide avec la classe `oqf-slot--todo` (un surlignage qui s'imprime, réglé par `--oqf-todo-bg`) et un `title` portant la consigne ; une cellule `empty` donne un champ vide sans surlignage.

```liquid
<td>{% slot "glass" w: 12 %}</td>
```

### 8.3 `tick`

`tick` (alias français `coche`, droit `forms.fill`) écrit une case à cocher pour une zone de type `check` : cochée quand la valeur du plan est `true`. L'état est dans le plan ; le gabarit n'écrit aucune condition. Paramètres : `slot` (alias `zone`, première valeur), `image` (un pictogramme du paquet, `images/`, dessiné à côté), `label` (alias `libelle`, un texte à côté) et `w` (le côté en mm, 5 par défaut). Elle écrit un `span` `oqf-tick` (et `oqf-tick--on` quand elle est cochée) avec l'ancre d'un champ de type `checkbox` dont l'état initial est celui du plan ; un `todo` donne une case non cochée et surlignée.

### 8.4 `pick`

`pick` (alias français `choix`, droit `forms.fill`) écrit une case d'un **groupe** pour une zone de type `choice` : cochée quand la valeur du plan est égale à `value`. Paramètres : `slot` (alias `zone`), `value` (alias `valeur`, obligatoire), et `image`, `label`, `w` comme pour `tick`. Elle écrit un `span` `oqf-pick` avec l'ancre d'un champ de type `radio`, un groupe par zone du plan (le nom dérivé, §10.2), cochée quand `slot == value`. Sans valeur dans le plan, ou avec un `todo`, aucune case n'est cochée et le groupe est signalé.

```liquid
{% pick slot: "hand", value: "left",  image: "images/hand-left.svg" %}
{% pick slot: "hand", value: "right", image: "images/hand-right.svg" %}
```

### 8.5 `rows`

`rows` (alias français `lignes`, aucun droit) est la **grille de lignes paginée**, une balise de bloc. Elle répète son contenu pour chaque entrée de `sheet.entries`, puis pour chacune des `sheet.blank` lignes vides. Le nombre de lignes est celui du plan (`entries.perPage`) : le gabarit ne l'écrit jamais (règle F12). Dans le bloc, `row.n` est le rang de la ligne dans la page à partir de 1, `row.blank` est vrai pour une ligne vide, `row.units` liste les unités de l'entrée, `row.class` vaut `oqf-row` (suivi de `oqf-row--blank` pour une ligne vide) et `entry` est l'entrée de la ligne. Elle n'a de sens que pour `layout: table` : pour une `sheet`, c'est l'erreur visible `rows-not-table`.

```liquid
<table class="oqf-rows">
  <thead><tr><th>Mark</th><th>Qty</th><th>W</th><th>H</th><th>Colour</th><th>Glass</th></tr></thead>
  <tbody>
  {% rows %}
    <tr class="{{ row.class }}"><td>{% slot "mark" w: 30 %}</td><td>{% slot "qty" w: 10 %}</td>
        <td>{% slot "width" w: 14 %}</td><td>{% slot "height" w: 14 %}</td>
        <td>{% slot "colour" w: 10 %}</td><td>{% slot "glass" w: 10 %}</td></tr>
  {% endrows %}
  </tbody>
</table>
<p>Page {{ sheet.n }} / {{ sheet.of }}</p>
```

La ligne d'en-tête du tableau est répétée sur chaque page par les règles de la partie 3 §8.4, et une ligne n'est jamais coupée.

### 8.6 `codes`

`codes` (alias français `codes`, aucun droit) écrit la **légende des codes** d'une table : une liste de codes et de libellés. Paramètres : `table` (la première valeur), `column` et `label` (les deux colonnes montrées, `code` et `label` par défaut), `used` (alias `utilises` : ne lister que les codes qui figurent dans la page, vrai par défaut) et `scope` (`page` ou `form`, pour les codes utilisés). Elle lit une table du paquet, comme `cell` lit `data` (partie 3 §7.5), et écrit un `div.oqf-codes` avec un `div.oqf-codes__item` par code : le code en gras, un tiret demi-cadratin et le libellé (la légende d'un `design`, §9.3 point 5, est écrite de la même façon). Un libellé qui est une phrase du bon est un texte fixe de la table, non un montant (règle F10).

### 8.7 Fonctions de la partie 3 qu'un bon peut employer

`field`, `img`, `image`, `qrcode`, `product`, `article`, `label`, `exists` (le droit `tariff.read` pour les filtres qui lisent le tarif), `banner`, `legend`, `dot`, `new`, `noteref`, `star`, `arrow`. **Interdites** : `price`, `from`, `option`, `options`, `grid`, `matrix`, `example`, `explain`, `swatch`, `amount`, `minimum`, `surcharge`, `euros`, `per_m2`, `per_lm`, `cell`, `price_text`, `manual` : elles demandent le droit `price.compute` ou écrivent un montant, que ce module n'a pas (l'erreur visible `function-not-allowed`, règle F10).

### 8.8 Le champ « à préciser » : pas de fonction de plus

Un champ laissé vide et signalé est une `slot` à l'état `todo`, à condition que la zone soit **déclarée** dans `mapping.json` avec `{ "todo": "consigne" }`. C'est voulu : une fonction `todo` écrite dans un gabarit créerait un champ qui n'est pas dans le plan, donc invisible du contrôle et de la liste des cellules à compléter. Un champ libre sans origine (un champ « remarques ») reste possible avec `field` (droit `forms.fill`) ; il est compté dans `free_fields` du rapport, non dans le plan.

---

## 9. Description ou gabarit

Un bon s'écrit d'**exactement une** de deux façons (règle F4). La première convient à la plupart des bons, la seconde aux bons très dessinés.

| | `design` (défaut) | `template` |
|---|---|---|
| Ce que c'est | une description JSON du bon dont le HTML est écrit | un gabarit HTML et Liquid (§8) |
| Qui l'écrit | quelqu'un qui n'est pas développeur, avec un éditeur de bons | quelqu'un qui écrit du code |
| Convient à | des tableaux de lignes et des fiches régulières | un bon dessiné au millimètre, une mise en page libre |
| Testé | par la description : le validateur vérifie que chaque zone du plan est dessinée, sans rendu (règle F12) | par le HTML produit |

**Il n'y a pas de Markdown dans les bons de la 0.3.** Un texte fixe (conditions, consignes, remarque en bas de page) est un **texte brut par langue**, dans `notes` de la description, dans `data/*.json` ou dans un gabarit ; pas de chaîne de cinq étapes pour trois lignes de conditions, et pas de collision des soulignements avec les noms de champs ou les codes d'une table. La partie 3 est inchangée : Markdown et sa syntaxe courte y restent valides et facultatifs.

### 9.1 Ce que le moteur de rendu écrit d'une description

Le HTML écrit à partir d'un `design` n'emploie que les classes du contrat (`oqf-rows`, `oqf-row`, `oqf-slot`, `oqf-tick`, `oqf-pick`, `oqf-codes`, …) et les fonctions du §8 : c'est ce qu'une personne écrirait à la main avec `template`. Le HTML est une fonction pure de la description et du plan, et chaque valeur va du plan à un attribut par **un seul échappement**, écrit une fois dans le programme.

### 9.2 `design.json`

Il est validé par `schemas/0.3/factory-design.schema.json`.

| Membre | Obligatoire | Sens |
|---|---|---|
| `design` | oui | `"0.3"` |
| `form` | oui | l'identifiant du bon |
| `title` | non | le titre du bon, un texte par langue |
| `paper` | non | le papier du bon quand le manifeste n'en dit rien (§3.5) : `size`, `orientation`, `margin` |
| `style` | non | `{ "fontSize"?, "ruleWidth"?, "gap"?, "titleSize"?, "titleHeight"?, "lineHeight"? }` : taille de police en points (7 par défaut), épaisseur des filets en points (0,3), espace en mm entre blocs, rangées et sections (2), taille du titre du bon en points (10, gras), hauteur de la ligne de titre en mm (5), facteur d'interligne (1,3) ; pour tout le bon (§9.3) |
| `header` | non | les **rangées de blocs** au-dessus du tableau ou du corps (§9.3) |
| `columns` | pour un `table` | les colonnes du tableau (ci-dessous), dans l'ordre dessiné |
| `rowHeight` | non, `table` seulement | la hauteur d'une ligne en mm, 6 par défaut |
| `headerHeight` | non, `table` seulement | la hauteur des en-têtes de colonnes en mm, dérivée si absente (§9.3) |
| `groups` | non, `table` seulement | des en-têtes groupés : `[ { "title", "from", "to" } ]`, `from` et `to` étant les zones de la première et de la dernière colonne du groupe, qui sont consécutives |
| `body` | pour une `sheet` | les rangées de blocs de la fiche (§9.3) |
| `footer` | non | des rangées de blocs sous le tableau ou le corps, après les légendes |
| `legend` | non | un **tableau** de blocs de légende, chacun `{ "codes": table, "title"?, "column"?, "label"?, "used"?, "scope"?, "columns"? }`, chacune écrite par `codes` (§8.6) ; `columns` est le nombre de colonnes où elle est composée, 1 par défaut |
| `notes` | non | un texte brut fixe par langue, le dernier élément de la page, sur toute la largeur utile ; une ligne par ligne du texte (séparées par `\n`), sans retour à la ligne automatique (§9.3) |

Une **colonne** est `{ "slot", "w", "n"?, "title"?, "vertical"?, "values"?, "image"?, "fontSize"? }` :

- `slot` : la zone du plan qui remplit les cellules de la colonne ; `w` : la largeur en mm ;
- `n` : le **numéro de la colonne**, dessiné sous son intitulé, centré, dans l'en-tête ;
- `title` : l'intitulé ; `vertical` : `true` lit l'intitulé de bas en haut (`false` par défaut, horizontal) ;
- `image` : un pictogramme dessiné dans l'en-tête, au-dessus de l'intitulé ;
- `values`, pour une zone de type `choice` seulement : la liste des cases de la colonne, chacune `{ "value", "label"?, "image"? }`. La colonne de largeur `w` est découpée en autant de sous-colonnes égales qu'il y a de valeurs ; l'en-tête de chaque sous-colonne montre le `label` de la valeur (ou son `image`, ou les deux), vertical quand `vertical` est vrai ; chaque cellule contient une case radio par sous-colonne, toutes d'un même groupe nommé par la zone, cochée pour la valeur que tient le plan (comme `pick`, §8.4). Une zone de type `check` en colonne sans `values` est une colonne d'une case à cocher (`tick`, §8.3) ;
- `fontSize` : remplace `style.fontSize` pour cette colonne.

Un **bloc** est exactement l'un des suivants ; chaque bloc PEUT porter `w` (mm), `h` (mm) et `fontSize` :

- `{ "slot", "caption"?, "w"?, "h"? }` : une zone écrite comme un champ, avec une légende (une courte ligne de texte en haut à gauche du bloc, le champ en dessous occupant le reste du bloc) ;
- `{ "text", "w"?, "h"? }` : un texte fixe, brut, renvoyé à la ligne dans le bloc ;
- `{ "ticks": [ { "slot", "label"?, "image"?, "w"? } ], "title"? }` : un groupe de **cases à cocher**. Chaque élément est une case pour une zone de type `check`, dessinée comme un carré de 4 mm, puis son `image` (un pictogramme du paquet, de 5 mm de haut), puis son `label` ; les éléments se suivent de gauche à droite, chacun dans une cellule de sa propre largeur `w` (mm) ou, pour ceux sans `w`, d'une part égale de la largeur qui reste dans le bloc. `title`, s'il existe, est une ligne de texte au-dessus des éléments, en haut à gauche du bloc ;
- `{ "pick": zone, "values": [ { "value", "label"?, "image"? } ], "title"? }` : un groupe de **choix** pour une zone de type `choice` : une case radio par valeur, disposée comme les éléments de `ticks` (case, pictogramme, libellé), la case cochée étant celle dont la `value` égale la valeur du plan ;
- `{ "render": nom, "h" }` : un composant de `factory/shared/` écrit dans le langage de gabarit, pour ce que la description ne sait pas dire (un croquis, un plan) ; il est dessiné dans un rectangle `w` × `h` et `h` est obligatoire.

Un bon `table` a des `columns` et un bon `sheet` a un `body`, jamais les deux et jamais aucun (règle F12). Chaque zone nommée existe dans `mapping.json` avec un type qui convient à son bloc, et est dessinée au plus une fois. Une zone déclarée et non dessinée porte `"unused": true` ; sinon c'est un avertissement, pas une violation (règle F12), et elle n'a pas de champ dans le PDF.

<!-- check: design name="window-reno" -->
```json
{
  "design": "0.3",
  "form": "window-reno",
  "title": { "en": "Order form, renovation windows" },
  "paper": { "size": "A4", "orientation": "landscape", "margin": "10mm" },
  "style": { "fontSize": 7, "ruleWidth": 0.3 },
  "header": [
    [ { "slot": "customer", "caption": "Customer", "w": 90, "h": 9 },
      { "slot": "ref", "caption": "Reference", "w": 60, "h": 9 },
      { "text": "Renovation windows: order form", "h": 9 } ]
  ],
  "rowHeight": 7,
  "headerHeight": 30,
  "columns": [
    { "slot": "mark", "n": 1, "title": "Mark", "w": 50 },
    { "slot": "qty", "n": 2, "title": "Quantity", "w": 12, "vertical": true },
    { "slot": "width", "n": 3, "title": "Width", "w": 16, "vertical": true },
    { "slot": "height", "n": 4, "title": "Height", "w": 16, "vertical": true },
    { "slot": "colour", "n": 5, "title": "Colour", "w": 16 },
    { "slot": "glass", "n": 6, "title": "Glass", "w": 16 },
    { "slot": "ral", "n": 7, "title": "RAL", "w": 24 }
  ],
  "groups": [ { "title": "Dimensions (mm)", "from": "width", "to": "height" } ],
  "legend": [
    { "codes": "colour_code", "title": "Colour codes", "columns": 2 },
    { "codes": "glass_code", "title": "Glazing codes", "columns": 2 }
  ],
  "footer": [ [ { "slot": "qty_total", "caption": "Total quantity", "w": 40, "h": 9 } ] ],
  "notes": { "en": "Fixed conditions text, plain text." }
}
```

<!-- check: design name="door-sheet" -->
```json
{
  "design": "0.3",
  "form": "door-sheet",
  "title": { "en": "Entrance door sheet" },
  "style": { "fontSize": 8 },
  "header": [ [ { "slot": "ref", "caption": "Reference", "w": 80, "h": 9 }, { "text": "Entrance door sheet", "h": 9 } ] ],
  "body": [
    [ { "slot": "mark", "caption": "Mark", "w": 60 }, { "slot": "qty", "caption": "Quantity", "w": 20 },
      { "slot": "width", "caption": "Width (mm)", "w": 30 }, { "slot": "width_fab", "caption": "Manufacturing width (mm)" } ],
    [ { "pick": "hand", "title": "Hand", "w": 90,
        "values": [ { "value": "left", "label": "Left", "image": "images/hand-left.svg" },
                    { "value": "right", "label": "Right", "image": "images/hand-right.svg" } ] },
      { "ticks": [ { "slot": "has_fanlight", "label": "Fanlight" } ], "title": "Options" } ],
    [ { "slot": "lock", "caption": "Lock", "w": 40 }, { "slot": "barrel_ref", "caption": "Barrel reference" } ],
    { "render": "components/door-sketch", "h": 60 }
  ],
  "legend": [ { "codes": "lock_code" } ]
}
```

### 9.3 Le modèle de mise en page

Deux moteurs de rendu DOIVENT dessiner le même bon à partir de la même description et du même plan : les positions et les tailles viennent des règles ci-dessous, jamais du goût du moteur. Tout est en millimètres, sauf la taille de police et l'épaisseur des filets, en points (1 pt = 0,3528 mm).

1. **La page.** La **zone utile** est le papier du bon (§3.5) moins les marges (`margin`, 10 mm de chaque côté par défaut). Elle est dessinée de haut en bas dans cet ordre : le titre (s'il existe), les rangées de `header`, puis pour un `table` le tableau (en-têtes, puis lignes), pour une `sheet` les rangées de `body`, puis la `legend`, puis les rangées de `footer`, puis `notes`.
2. **Rangées de blocs.** Un élément de `header`, `body` ou `footer` est soit un bloc, une rangée à lui seul, soit un tableau de blocs, une rangée où les blocs se placent côte à côte de gauche à droite, séparés par l'espace (`style.gap`, 2 mm). Un bloc avec `w` a cette largeur ; les blocs sans `w` d'une rangée se partagent à égalité la largeur que les autres et les espaces laissent. Une rangée dont tous les blocs ont un `w` est **alignée à gauche** et n'est pas étirée ; il en va de même d'un tableau plus étroit que la largeur utile. La hauteur d'une rangée est le plus grand `h` de ses blocs ; un bloc sans `h` a la valeur par défaut de son genre : 8 pour une zone, 5 pour un texte, 6 pour `ticks` et `pick` ; `render` n'en a pas et exige `h`. Chaque bloc est dessiné comme un rectangle `w` × hauteur de rangée avec une bordure de l'épaisseur de filet, et les rangées se suivent séparées par l'espace. Le même espace sépare les sections du point 1 (titre, en-tête, tableau ou corps, chaque légende, pied, notes) ; il n'y en a aucun à l'intérieur du tableau.
3. **Débordement.** La somme des `w` d'une rangée de blocs plus ses espaces, et la somme des `w` des `columns`, NE DOIT PAS dépasser la largeur utile ; et la hauteur totale de la page (titre, rangées, tableau de `perPage` lignes, légendes, notes, et les espaces) NE DOIT PAS dépasser la hauteur utile. Sinon la description est fausse : un validateur signale l'erreur `design-overflow`, et un moteur de rendu la refuse au lieu de couper ou de réduire. Le schéma ne peut pas le vérifier, car il lui faut le papier.
4. **Le tableau.** L'en-tête des colonnes a la hauteur `headerHeight` ; absent, elle est dérivée : 7 mm si aucun intitulé n'est vertical, sinon 26 mm ; plus 4 mm si une colonne a `n` ; plus 5 mm si le bon a des `groups`. Les en-têtes groupés sont dessinés sur la ligne du haut de l'en-tête, chacun au-dessus des colonnes de `from` à `to` (qui DOIVENT être consécutives et NE DOIVENT PAS chevaucher un autre groupe) ; une colonne sans groupe prend toute la hauteur. L'intitulé d'une colonne est centré dans la largeur de la colonne, le numéro `n` centré sous l'intitulé. Une colonne qui a `values` (une colonne de choix dessinée en plusieurs cases) a son intitulé, s'il existe, sur une première ligne d'une hauteur de ligne, sur toute la largeur de la colonne, fermée par un filet ; sous cette ligne se tiennent les sous-colonnes, une par valeur, de même largeur, chacune avec le libellé de sa valeur (vertical quand la colonne est `vertical`), dans le reste de la hauteur de l'en-tête. La page contient les `perPage` lignes du bon, lignes vides comprises (§3.4, §6.4), chacune haute de `rowHeight` (6 mm par défaut), bordée de filets ; le nombre de lignes ne vient jamais de la hauteur.
5. **La légende.** Chaque `legend` est dessinée après le tableau ou le corps et avant le `footer`, séparée de ce qui précède par l'espace, sur toute la largeur utile : son `title` facultatif sur une première ligne (gras, une hauteur de ligne), puis les codes (`code` en gras, un tiret demi-cadratin, le libellé en graisse normale), un par ligne, remplis par colonne (de haut en bas, puis la colonne suivante) en `columns` colonnes de même largeur séparées par deux fois l'espace (4 mm). Une **hauteur de ligne** est la taille de police fois `style.lineHeight` (1,3), convertie en mm. Les codes sont répartis le plus également possible, les premières colonnes prenant le code en plus ; la hauteur de la légende est sa ligne de titre plus ce nombre de lignes. Une légende qui n'a aucun code à lister (pour `used`, aucun code de sa table ne figure dans la page) n'est **pas dessinée** : elle ne prend ni hauteur ni espace. Le contrôle de débordement (point 3) prend le **pire cas**, une légende qui liste tous les codes de sa table, de sorte qu'aucune page ne déborde à cause des codes qu'elle emploie.
6. **Le titre et les notes.** Le `title` du bon (dans la langue de la demande) est la première chose de la page : une ligne de `style.titleSize` points (10, gras), haute de `style.titleHeight` mm (5), alignée à gauche. `notes` a la taille de police du bon et la hauteur de ligne ci-dessus ; ses lignes sont celles du texte coupé à chaque `\n`, sans retour à la ligne automatique, donc sa hauteur est le nombre de lignes fois la hauteur de ligne ; une ligne plus large que la largeur utile est un `design-overflow`.
7. **Typographie.** La taille de police est `style.fontSize` (7 pt par défaut) et l'épaisseur de filet `style.ruleWidth` (0,3 pt par défaut) ; une colonne ou un bloc PEUT remplacer la taille de police par `fontSize`, et rien d'autre n'est remplaçable. La famille de police et les couleurs viennent des réglages du bon (partie 3 §4.1). Les légendes, titres et libellés ont la taille de police de leur bloc, jamais moins de 4 pt.

8. **Le repère de page.** Un bon dessiné depuis un `design` porte le repère `Page n / of`, où `n` et `of` sont ceux de la feuille (§6.4), en bas à droite de la zone utile, collé à ses bords droit et bas, en 6 pt (et non `style.fontSize`) et en gris. Il est hors du flux de la mise en page : il ne prend aucune hauteur et ne compte pas dans le contrôle de débordement. Le mot est `Page` dans toutes les langues. Un gabarit écrit le sien avec `sheet.n` et `sheet.of` (§8.1).

Les erreurs de cette section sont des erreurs visibles du contrôle (§11.1, étape 9) : `design-overflow`, et les erreurs de forme de la règle F12.

---

## 10. Rendu

Le moteur de rendu lit le plan, écrit le HTML (à partir de la description du §9 ou du gabarit du §8, avec le même langage de gabarit restreint et les mêmes règles que la partie 3 §5, un rendu statique ou client donnant le même HTML, partie 3 §10.2), puis fait le PDF et ses champs comme le disent la partie 3 §8 et §11.3.

### 10.1 Ce qui est dessiné

Tout ce qui est sur le bon est dans le plan : le moteur de rendu n'écrit aucune valeur que le plan ne porte pas. Un bon qui contient un montant est refusé (règle F10). Les champs du PDF sont dessinés **nus** : ni cadre ni fond propres, pour que les filets imprimés et le surlignage d'une cellule à compléter restent visibles ; la taille du texte est celle de son bloc ou de sa colonne. Un programme qui n'a pas de moteur de PDF montre le plan, l'aperçu HTML avec ses champs de saisie (des éléments `<input>` visibles et modifiables, Annexe A `field`) et l'impression papier (`@page`) ; c'est la classe **planificateur** de la partie 0 §4.2.

### 10.2 Noms des champs PDF

Chaque cellule du plan a un champ dont le nom est **dérivé** : `<bon>__s<n>__r<m>__<zone>` pour une cellule d'une entrée (`s` la page du bon, `r` la ligne dans la page à partir de 1, lignes vides comprises ; `r1` pour une `sheet`), `<bon>__s<n>__c__<zone>` pour une cellule de `common` et `<bon>__s<n>__t__<zone>` pour une cellule de `totals`. Les caractères sont des lettres, des chiffres, `_` et `-`, comme pour `field`. Le nom est stable, unique dans tout le PDF quel que soit le nombre de bons et de pages (un identifiant de bon et un identifiant de zone n'ont pas deux `_` de suite, donc les séparateurs sont sans ambiguïté), et il reste unique quand des PDF de plusieurs bons sont fusionnés : les champs de chaque page sont conservés. Un groupe de choix est un groupe de cases radio qui partagent le nom dérivé de leur zone.

### 10.3 Pages et papiers

Le PDF a une page par `sheet` du plan, dans l'ordre de `forms[]` et de `documents[]`, et la taille de chaque page est le `paper` de son bon (§3.5). `documents` regroupe les bons en fichiers (`one`, ou `per-form`).

### 10.4 Le plan joint au PDF

Par défaut, le moteur de rendu **joint le plan** au PDF, comme un fichier `oqf-plan.json`, et écrit son empreinte dans les propriétés du PDF ; une option le désactive. Le PDF peut alors être rejoué (« d'où vient ce `D1` ? ») et prépare d'autres sorties. Le plan ne contient rien que le PDF n'affiche déjà : le nom et la référence du revendeur, et le contenu des bons.

Il n'y a **pas de page récapitulative** des cellules à compléter dans le PDF : la liste `todo` est dans le plan et dans le rapport, et une interface la montre. Un PDF n'est pas un bon officiel du fournisseur auquel on ajoute une page.

---

## 11. Le contrôle

Un planificateur et un moteur de rendu offrent le contrôle ; un document qui y échoue NE DOIT PAS être présenté comme un résultat de ce module. Les étapes 1 à 5 travaillent sur le plan seul (navigateur compris) ; les étapes 6 à 9 demandent le HTML et le PDF.

### 11.1 Ce qui est vérifié

1. **Commande.** Elle correspond à son schéma et au `tariff.id`, à la `version` et aux empreintes du paquet (règle F11), et passe la partie 2 §4.
2. **Rejeu du plan.** Le plan est **recalculé** à partir de `(commande, paquet, demande)` ; sa forme comparable (§6.6) DOIT être égale à celle du plan contrôlé (règle F9). Le contrôle ne compare pas `planHash`. Chaque script est exécuté deux fois et les deux sorties DOIVENT être égales.
3. **Rejeu des origines.** Chaque cellule `filled` est reconstruite depuis son `origin` : le `valueId` est celui de `result.properties` de l'unité, la ligne de la table existe pour cette clé, l'expression d'une origine `calc`, évaluée de nouveau dans la portée de l'unité (§3.3), donne la valeur (`inputs` est là pour une personne et n'est pas comparé), et les opérations d'un script sont dans ses droits. Le rejeu d'une zone fusionnée recalcule la cellule de chaque unité sur `entry.units` et applique de nouveau le `merge` de la zone.
4. **Couverture et conservation.** Chaque unité est servie par au moins un bon ou listée dans `unserved` ; la somme des `qty` d'un bon qui a une zone `qty` égale la somme des quantités de ses unités (aucune pièce perdue ni doublée par une fusion) ; chaque `follows` a un bon suivi.
5. **Signaux.** Le décompte des `todo`, des `unserved` et des cellules `empty` à cause d'un `expr-null`. Ce sont des **signaux** : ils ne font pas échouer le contrôle.
6. **Pages.** Le nombre de pages du PDF est le nombre de `sheets`, et la taille de chaque page est le `paper` de son bon.
7. **Champs dans le PDF.** Les champs du PDF sont lus : chaque cellule du plan a son champ (nom dérivé, §10.2) et sa valeur initiale ; chaque case à cocher a l'état du plan ; chaque `todo` est vide ; aucun champ ne manque et aucun ne reste sans cellule (hors `free_fields`).
8. **Empreintes et ressources.** Les fichiers de `factory/` sont ceux du manifeste du paquet (règle F1), les bibliothèques ont leurs empreintes, et rien n'est chargé de l'extérieur (règle F2).
9. **Erreurs.** Le nombre d'erreurs visibles est nul : `onMiss: error`, un script en échec, une opération rejetée, une fonction interdite, un nom de zone inconnu.

### 11.2 Le rapport

<!-- check: none reason="the report is informative, as the report of Part 3 §13.2: no schema in 0.3" -->
```json
{
  "ok": true,
  "order": { "id": "D-2026-00417", "sha256": "0b03499fc87c53619f779db2ae7738325490b8decf7e2ce716b7d062dc41a218" },
  "package": { "tariff": { "id": "demo_windows", "version": "2026.1" }, "factory": { "id": "demo-windows-factory", "version": "1.0.0" } },
  "plan": { "sha256": "b3a94a6c0c1f8e4d17d9d2c71b6e5a0a45fd3b7d12e0e6a7b0a9d45c1b0e5f21", "replayed": true, "differences": [] },
  "origins": { "checked": 24, "mismatches": [] },
  "coverage": { "units": 4, "served": 4, "unserved": [], "lost": [], "quantities": { "mismatches": [] } },
  "signals": { "todo": [ { "form": "window-reno", "unit": "3", "slot": "glass", "reason": "table-miss" } ], "empty_expr_null": 0 },
  "scripts": [],
  "pages": { "count": 3, "sizes": ["297x210", "210x297", "210x297"], "mismatch": [] },
  "pdf": { "checked": true, "absent": [], "unmatched": [], "fields_expected": 98, "missing": [], "different": [], "orphans": [], "free_fields": 0 },
  "hashes": { "checked": 31, "bad": [] },
  "resources": { "remote": [], "rendered": true },
  "errors": [],
  "validation": { "violations": [], "warnings": [], "uncovered": [], "stale": [] },
  "violations": []
}
```

`resources.rendered` vaut `true` quand le HTML de chaque document a été chargé, réseau coupé ; quand il vaut `false`, le réseau n'a pas été contrôlé par un rendu (les règles statiques du §12 s'appliquent toujours), et un programme DOIT le dire à côté du verdict.

`fields_expected` compte les champs des cellules du plan et ceux des lignes vides. `pdf.checked` vaut `true` quand un PDF a été lu ; `pdf.absent` liste les documents du plan qui n'ont pas de PDF, et `pdf.unmatched` les PDF qui sont le PDF d'aucun document. `coverage.lost` liste les unités qu'aucun bon ne sert et que `unserved` ne liste pas (et une annexe dont le bon suivi n'est pas dans le plan). `validation` est le rapport des règles statiques F1 à F14 sur le paquet (le même que `oqf factory validate` : `violations`, `warnings`, et les lignes `uncovered` et `stale` des tables). `violations` rassemble les défauts qui portent un numéro de règle (et les PDF absents ou sans document, sans règle), chacun avec sa place dans le rapport, pour qu'un programme puisse les lister sans parcourir le rapport.

### 11.3 Verdict

Le contrôle **réussit** (`ok` vaut `true`) quand `plan.differences`, `origins.mismatches`, `coverage.quantities.mismatches`, `coverage.lost`, `scripts[].rejected`, `pages.mismatch`, `pdf.absent`, `pdf.unmatched`, `pdf.missing`, `pdf.different`, `pdf.orphans`, `hashes.bad`, `resources.remote`, `errors` et `validation.violations` sont vides. `signals.todo` et `coverage.unserved` ne comptent **pas** dans le verdict : ce sont des **alertes pour une personne, non des défauts du document**. Un programme DEVRAIT montrer côte à côte le verdict et la liste des signaux, et DEVRAIT échouer par un code de sortie non nul quand `ok` est faux.

---

## 12. Règles du module d'usine

Un paquet qui porte `factory/` est conforme à cette partie quand les documents de `factory/` correspondent à leurs schémas (`factory-manifest`, `factory-mapping`, `factory-table`, `factory-design`, `factory-plan` et `factory-script-output`, dans `schemas/0.3/`) et que ces règles tiennent. Un validateur DOIT signaler une violation avec le numéro de la règle. Les règles de la partie 1 §15 et de la partie 3 §15 ne changent pas.

| # | Règle |
|---|---|
| F1 | Tout fichier de `factory/` est listé dans `files` du manifeste du paquet, avec son empreinte ; `modules` contient `factory`, et aussi `print` quand `uses.print` n'est pas vide ; chaque chemin de `uses.print` est un fichier de `print/` (§2.2, §2.4) |
| F2 | Aucune ressource, bibliothèque, style, police ou script n'est adressé hors du paquet : pas d'adresse `http:`, `https:`, `ftp:`, `file:` ni sans protocole ; un chemin ne contient pas `..` et ne commence pas par `/` ; le moteur de rendu coupe le réseau pendant le rendu, et une demande qu'il bloque enfreint cette règle (§2.3, partie 3 §2.3) |
| F3 | Le document du tarif ne porte rien pour l'atelier : aucun membre `factory`, aucun membre dont le nom commence par `x-factory` à la racine (§1.2) |
| F4 | Le manifeste est valide : identifiants de bons uniques, `layout` connu, exactement un de `template` et `design`, `entries.mode` connu, `perPage` présent si et seulement si `layout` est `table`, `serves` présent si et seulement s'il n'y a pas de `follows`, `follows` vise un bon existant et sans boucle, au plus un `dispatcher` et au plus un script `form` par bon, `target.tariff` est le `tariff.id` du paquet, la version du tarif est dans `target.versions`, `target.sha256`, s'il est donné, est le SHA-256 de `tariff.json`, et une zone de type `check` a une source `check` (§3, §4.2) |
| F5 | Chaque identifiant de `serves.products` et `serves.ranges` existe dans le tarif ; chaque nom d'une expression (`when`, `expr`, `check`, `key` d'une table) se résout dans au moins un produit servi, sinon il vaut `null` à l'usage (comme partie 1 §8.4) ; chaque produit du tarif est servi par au moins un bon **ou** listé dans `x-unserved` du manifeste (un avertissement, non une violation) (§3.3) |
| F6 | Chaque table citée existe ; ses colonnes de clé existent ; chaque `column` demandée existe ; chaque cellule de clé qui n'est pas `*` est l'identifiant d'une valeur d'une propriété servie (une ligne `stale` est une violation) ; les valeurs sans ligne sont seulement signalées (`uncovered`) (§5.2) |
| F7 | Chaque fonction d'un gabarit et chaque opération d'un script ont leur droit dans les `rights` de leur bon ou de leur script, et ceux-ci sont dans les `rights` du module ; `plan.route` n'est donné qu'au répartiteur ; un script de bon n'a que `plan.fill`, sur son propre bon (§3.6) |
| F8 | Un script n'emploie aucun global interdit (§7.4 ; analyse statique dans la mesure du possible, exécution contrôlée sinon) ; toute opération rejetée et tout script en échec comptent comme une erreur (§7.3, §7.4) |
| F9 | Le plan est une fonction pure de `(commande, paquet, demande)` : aucun script ni aucun moteur de rendu ne lit l'heure, un nombre au hasard, la machine ni le réseau ; le rejeu donne un plan équivalent, et un même programme les mêmes octets (§6.6, §7.4) |
| F10 | Aucun gabarit, `mapping.json`, table, description ou script ne contient de montant (un nombre suivi d'un symbole ou d'un code monétaire, comme P1) ni n'en écrit en sortie (comme P9) ; aucune fonction de prix (§8.7) ; une source `order` ne lit que les chemins du §4.2 ; la commande donnée à un script ou à un gabarit ne porte aucun montant (§7.2) |
| F11 | La commande donnée au module est pour le tarif du paquet : mêmes `tariff.id` et `tariff.version`, et les empreintes de la partie 2 §4 : quand la commande porte `tariff.contentSha256` (partie 2 §2), c'est lui qui décide, et un `tariff.sha256` différent n'est qu'une information ; sinon `tariff.sha256`, quand il est présent, est le SHA-256 de `manifest.json`. Faute de quoi la commande est refusée, non corrigée |
| F12 | La règle de lignes est écrite une fois : un gabarit n'écrit pas de nombre de lignes par page et emploie `rows` ; une description a `columns` si et seulement si le bon est un `table`, et `body` si et seulement si c'est une `sheet` ; une zone citée par un gabarit ou une description (`slot`, `tick`, `pick`) est déclarée dans `mapping.json` du bon, avec un type qui convient, et une zone déclarée est employée ou porte `"unused": true` (sinon un avertissement) (§3.4, §9.2) |
| F13 | Aucun module ne change un résultat d'évaluation (partie 0 §4.5) : `factory/` n'est jamais lu pour calculer un prix, et le plan ne modifie pas la commande |
| F14 | Rien n'est envoyé : aucun fichier de `factory/` ne déclare un droit, une fonction ou un script qui atteigne le réseau, et aucune demande ne quitte la machine pendant le rendu ; la sortie est un fichier qu'une personne garde, imprime ou transmet elle-même (§2.3, §3.6, §7.4) |

Les règles qu'un schéma peut vérifier (F2 pour `libs` et les chemins, F3, F4 en partie, F12 pour la description) ont leurs documents faux dans la liste de `schemas/0.3/check.mjs`. Les cas de conformité du module sont dans `conformance/0.3/factory/` : `valid/` pour les paquets conformes et `invalid/` pour les paquets qui enfreignent chacun une règle (`rule-F1-…`, et ainsi de suite), comme pour la suite d'impression (`conformance/0.2/print/`, complétée par `conformance/0.3/print/`). Des paquets d'exemple complets, chacun avec un dossier `factory/`, sont `examples/window/` et `examples/entrance-door/`.

---

## 13. Hors de la 0.3

Laissé à des versions ultérieures, sans être promis. La conception laisse ces portes ouvertes :

| Sujet | En 0.3 | Ce qui reste possible |
|---|---|---|
| **Envoi** de la commande au site du fabricant | rien n'est envoyé ; il n'y a aucun droit réseau (§3.6, F14) | un envoi serait une **sortie du plan** pilotée par une personne, jamais un droit d'un script. Le nom `send` est **réservé** dans le manifeste et est refusé |
| **Un format de fichier propre au fabricant** | seul le PDF est défini | les zones ont des noms et des types stables : un `writer` qui prend le plan et une table de zone vers colonne. Le nom `writers` est **réservé** et est refusé ; le plan seul en JSON est déjà un document |
| **Un script par élément** (chaque produit ou option) | seuls `dispatcher` et `form` existent | le rôle `item` est **réservé** dans `scripts` et est refusé ; le contrat du §7 s'y étend avec les mêmes `ops` |
| **Des groupes de bons alternatifs** | `serves` par produit est le cas normal ; `when` raffine | le membre `group` d'un bon est **réservé** et est refusé ; sans groupe, **chaque** bon qui convient sert l'unité |
| **Un prix sur un bon** (un total, une valeur déclarée) | interdit (F10) | une origine `order-amount` qui lit `items[].result`, déjà contrôlé par la partie 2 §4 : un droit nouveau, à discuter |
| **Éclater une unité en plusieurs entrées** (deux vantaux, deux lignes) | pas d'opération `add-entry` | un `entries` à deux niveaux, ou une opération `split` ; rien dans le plan n'oblige à une entrée par unité (`entries[].units` est une liste) |
| **L'utilisateur choisit la règle de lignes** à la génération | fixée dans le manifeste, bon par bon | `entries.modes` et `request.entries.<bon>` ; le plan enregistre déjà la demande |
| **Un mode strict** (une unité non servie bloque) | une unité non servie est une alerte | `request.strict` |
| **Relire un PDF** qu'une personne a retouché | les champs ne sont lus que pour le contrôle | les noms dérivés sont stables et le plan voyage avec le PDF (§10.4) ; un outil ultérieur pourrait recharger les valeurs |
| **Plusieurs commandes dans un même PDF** | un plan, une commande | une liste de plans, hors du format |
| **Une page récapitulative des cellules à compléter** dans le PDF | non (§10.4) | un rendu séparé facultatif du plan |
| **Markdown dans un bon**, autres formats de table que JSON (CSV, tableur) | pas de Markdown (§9) ; les tables sont en JSON (un programme convertit un CSV, qui n'est pas dans le paquet) | une valeur texte de `notes` rendue par Markdown **seul**, sans gabarit autour |

La référence des fonctions de la catégorie *Gabarits de bons* est l'Annexe A.
