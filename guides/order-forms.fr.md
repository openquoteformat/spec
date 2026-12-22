# Remplir les bons de commande fournisseur

> Guide, non normatif. Les règles sont dans la [partie 4, Usine](../spec/0.3/fr/part-4-factory.fr.md) ; les fonctions de gabarit sont dans la [référence des fonctions](../spec/0.3/fr/annex-a-functions.fr.md). La partie 4 est un brouillon de travail de la 0.3.

Ce guide s'adresse à un fournisseur, un revendeur ou un éditeur de logiciel qui doit donner à un atelier **ses propres bons de commande** (un tableau de fenêtres, une fiche de porte, une fiche de pose) remplis à partir d'une commande qui dit déjà tout. Le revendeur garde les bons qu'il connaît. Le programme écrit dans les cases.

## 1. Ce que vous obtenez

Un paquet qui porte un dossier `factory/` (partie 4 §2) peut générer des bons. Le dossier contient les bons, les tables de codes et, si besoin, de petits scripts. Rien n'y est un prix. Rien n'est envoyé nulle part.

```
commande + paquet + demande ──▶ plan ──▶ HTML ──▶ PDF avec champs ──▶ contrôle
        (une fonction pure)    (ce que contient       (un moteur)      (le PDF dit ce que
                                chaque case, et                          dit le plan)
                                d'où il vient)
```

Le **plan** est un document JSON. Il dit quels bons sont nécessaires, quelles lignes a chaque bon, ce que contient chaque case et d'où vient chaque valeur. Le PDF est dessiné à partir du plan. Le plan est joint au PDF sous le nom `oqf-plan.json`.

L'idée à retenir : **un bon aide le revendeur, il ne décide pas.** Ce que dit la commande est écrit dans la case. Ce que le plan ne sait pas dire reste vide, est surligné en jaune et figure dans la liste des cellules à compléter. Le revendeur corrige à la main. Chaque champ est modifiable.

## 2. Ce qu'il faut

- Node 22 ou plus, et les dépôts côte à côte : `spec` (les exemples) et `tools` (le lecteur et l'outil usine).
- `cd tools/factory && npm install` (une fois), et `cd tools/print && npm install`. Le PDF est généré par la chaîne de l'outil d'impression.
- Google Chrome ou Chromium pour le PDF (définir `OQF_CHROME` s'il n'est pas trouvé). Poppler (`pdftotext`) sert au contrôle s'il est installé.

Gotenberg est un moteur facultatif. Ce guide n'en a pas besoin.

## 3. Fabriquer les bons d'un exemple en trois commandes

Les exemples `spec/examples/window` et `spec/examples/entrance-door` portent un dossier `factory/` et une commande prête dans `factory/examples/`. Depuis `tools/reader` :

```
node bin/oqf.js factory plan  ../../spec/examples/entrance-door ../../spec/examples/entrance-door/factory/examples/order-doors.json --out /tmp/doors-plan.json
node bin/oqf.js factory pdf   ../../spec/examples/entrance-door ../../spec/examples/entrance-door/factory/examples/order-doors.json --out /tmp/doors
node bin/oqf.js factory check ../../spec/examples/entrance-door ../../spec/examples/entrance-door/factory/examples/order-doors.json --pdf /tmp/doors/all.pdf
```

1. **`plan`** lit la commande et le paquet et écrit le plan. Les cellules à compléter et les unités qu'aucun bon ne sert sont écrites sur la sortie d'erreur : ce sont des signaux pour une personne.
2. **`pdf`** écrit `all.html`, `all.pdf` et `plan.json` dans `--out`. Ajoutez `--documents per-form` pour un PDF par bon, `--locale fr` pour le français, `--no-plan` pour ne pas joindre le plan au PDF.
3. **`check`** rejoue le plan à partir de la commande et du paquet, lit les pages et les champs du PDF, et se termine par `check: OK`, ou par le code de sortie 3 et la liste des écarts.

`oqf factory validate <paquet>` contrôle le paquet seul contre les règles F1 à F14 de la partie 4 §12. Les bons des exemples sont dans la [galerie de l'usine](https://openquoteformat.org/fr/factory/) de ce site.

## 4. Lire le plan et le verdict

Le plan est décrit dans la partie 4 §6. Trois membres en disent l'essentiel.

| Membre | Ce qu'il dit |
|---|---|
| `forms[].sheets[].entries[].cells` | une cellule par case : un `state` (`filled`, `empty` ou `todo`), une `value` et une `origin` |
| `todo[]` | la liste à plat des cellules à compléter, chacune avec une raison (`table-miss`, `source-todo`, …) et une aide |
| `unserved[]` | les unités qu'aucun bon ne sert. Elles ne sont jamais perdues et ne bloquent jamais |

Chaque cellule `filled` a une **origine** : la commande (`order`, `item`), une valeur choisie (`choice`), une ligne de table (`table`), un calcul (`calc`), un total (`total`), un texte fixe (`const`) ou un script (`script`). Demandez « d'où vient ce `D1` ? » et le plan répond.

Le contrôle réussit quand rien, dans le plan, les origines, les quantités, les pages, les champs du PDF, les empreintes et les erreurs visibles, ne diffère de ce qu'il doit être (partie 4 §11.3). Une cellule à compléter n'est **pas** un échec : c'est une alerte pour une personne.

## 5. Écrire un bon

Partez de l'exemple le plus proche. Un bon, ce sont quatre choses : une entrée du manifeste, un mapping, une table éventuelle, et un dessin (ou un gabarit).

```
factory/
  manifest.json
  tables/glass_code.json
  forms/window-reno/  mapping.json  design.json
  scripts/dispatch.js
```

Listez chaque fichier dans `files` du manifeste du paquet avec son `sha256`, et ajoutez `"modules": ["factory"]` (partie 4 §2.2). Modifier un bon, c'est publier une nouvelle version du paquet.

### 5.1 Le manifeste : quelles unités un bon sert

Un bon **sert** des produits ou des gammes. C'est la commande qui choisit le bon, pas l'utilisateur.

```json
{ "id": "window-reno", "label": { "en": "Windows, renovation order form" }, "layout": "table",
  "serves": { "products": ["pvc_2"] },
  "path": "forms/window-reno/", "design": "design.json", "mapping": "mapping.json",
  "entries": { "mode": "merge-identical", "perPage": 12, "blank": "fill" },
  "rights": ["forms.fill"] }
```

- `layout: table` est un tableau de lignes. `perPage` dit combien de lignes a une page, et `blank: fill` complète la dernière page avec des lignes vides à remplir à la main. 13 lignes distinctes avec `perPage: 12` donnent deux pages.
- `layout: sheet` est une fiche par entrée.
- `merge-identical` fusionne en une ligne les unités qui s'écrivent pareil sur le bon, en additionnant les quantités. Une cellule à compléter n'est jamais égale à une cellule remplie, et deux cellules à compléter ne fusionnent que si elles attendent la même chose : ces unités restent séparées.
- Le membre `merge` d'une zone dit comment ses valeurs se combinent quand des unités fusionnent : `identity` (le défaut : les valeurs doivent être égales, sinon les unités restent séparées), `join` (les valeurs sont jointes par une virgule, pour le repère), `sum` (les quantités s'additionnent), `first` (la première valeur est gardée) et `ignore` (la zone n'est pas comparée, la première valeur est gardée). Voir la partie 4 §3.4 et §4.1.
- Une **annexe** porte `follows` au lieu de `serves` : c'est un bon pour les unités d'un autre bon pour lesquelles `when` est vrai. Voir `door-glazing` dans l'exemple `entrance-door`.

### 5.2 Le mapping : les zones

`mapping.json` nomme chaque case du bon, une **zone** (*slot*), et dit d'où vient sa valeur.

```json
{ "form": "door-glazing",
  "slots": {
    "ref": { "scope": "order", "type": "text", "from": { "order": "order.reference" } },
    "mark": { "scope": "entry", "type": "text", "from": { "item": "mark" } },
    "model_code": { "scope": "entry", "type": "text", "from": { "table": "model_code", "key": "model", "column": "code" }, "onMiss": "todo" },
    "glass_w": { "scope": "entry", "type": "number", "from": { "expr": "width - 400" } },
    "t_frosted": { "scope": "entry", "type": "check", "from": { "check": "privacy == 'frosted'" } },
    "glass_thick": { "scope": "entry", "type": "text", "from": { "todo": "Glass thickness to specify" } }
  } }
```

`scope` vaut `order` (un en-tête, le même sur chaque page), `entry` (une cellule par ligne ou par fiche) ou `total`. Les sources sont `order`, `item`, `value`, `table`, `expr`, `check`, `const`, `todo`, `sum` et `count` (partie 4 §4.2). Une source `todo` est un champ à compléter à la main : déclarez-la dans le mapping, et elle figure dans le plan et dans la liste. Une source `order` ne lit que les chemins que liste la partie 4 §4.2 (aucun n'est un montant), et une zone de type `check` a une source `check`.

### 5.3 Une table de codes

Un atelier a ses propres codes. Une table transforme l'identifiant d'une valeur du tarif en code de l'atelier.

```json
{ "type": "rows", "id": "glass_code",
  "columns": [ { "id": "glazing", "type": "text" }, { "id": "finish", "type": "text" }, { "id": "code", "type": "text" }, { "id": "label", "type": "text" } ],
  "key": ["glazing", "finish"],
  "rows": [ ["double", "clear", "D1", "Double glazing 4/16/4"], ["triple", "*", "T1", "Triple glazing"] ] }
```

La clé est faite d'**identifiants**, jamais de libellés. Une cellule de clé `*` veut dire n'importe quelle valeur ; la première ligne qui convient l'emporte. Quand une valeur n'a pas de ligne, la cellule est `todo` (`onMiss`). `oqf factory validate` liste les valeurs sans ligne (`uncovered`) et refuse une ligne dont la valeur n'existe plus (`stale`, règle F6).

### 5.4 Le dessin

`design.json` décrit le bon en millimètres : un titre, des lignes de blocs, les colonnes d'un tableau, une légende de codes, une note. Il convient à la plupart des bons, et une personne qui n'écrit pas de code peut l'écrire.

```json
{ "design": "0.3", "form": "window-reno",
  "title": { "en": "Order form, renovation windows" },
  "paper": { "size": "A4", "orientation": "landscape", "margin": "10mm" },
  "header": [ [ { "slot": "customer", "caption": "Customer", "w": 90, "h": 9 }, { "slot": "ref", "caption": "Reference", "w": 60, "h": 9 } ] ],
  "columns": [ { "slot": "mark", "n": 1, "title": "Mark", "w": 50 }, { "slot": "qty", "n": 2, "title": "Quantity", "w": 12, "vertical": true } ],
  "legend": [ { "codes": "glass_code", "title": "Glazing codes", "columns": 2 } ],
  "notes": { "en": "Fixed conditions text, plain text." } }
```

Les largeurs et les hauteurs s'additionnent dans le papier : un dessin qui déborde est refusé (`design-overflow`), pas réduit. Le nombre de lignes est dans le manifeste (`perPage`), jamais dans le dessin. Il n'y a pas de Markdown dans un bon : un texte fixe est du texte brut.

### 5.5 Un gabarit, pour un bon très dessiné

Un bon dessiné au millimètre est un gabarit, `main.liquid`, dans le langage du module d'impression. Il lit le plan et écrit les cases avec cinq fonctions. Les noms anglais sont officiels ; des alias français existent.

| Fonction | Alias français | Écrit |
|---|---|---|
| `slot` | `zone` | un champ de texte |
| `tick` | `coche` | une case à cocher, cochée quand le plan dit `true` |
| `pick` | `choix` | une case d'un groupe de choix |
| `rows` | `lignes` | les lignes d'un tableau, lignes vides comprises |
| `codes` | `codes` | la légende des codes |

```liquid
{% pick slot: "hinge", value: "left",  label: "Left",  image: "images/hand-left.svg" %}
{% pick slot: "hinge", value: "right", label: "Right", image: "images/hand-right.svg" %}
{% tick slot: "t_frosted", label: "Frosted glass" %}
{% slot "glass_thick", w: 20 %}
```

Un gabarit ne calcule rien et ne teste rien sur la commande : il dessine le plan. Un gabarit qui appelle une fonction de prix est refusé (règle F10).

### 5.6 Un script, quand une table ne peut pas le dire

Une table ou une expression dit l'essentiel de ce qu'il faut à un bon. Le script sert pour le reste : une valeur qui dépend **d'autres unités** de la commande, ou de plusieurs propriétés d'une façon qu'une table ne dit pas, ou un bon que seule une règle sur plusieurs unités peut ajouter. Un script renvoie des **opérations** (`add-form`, `drop-form`, `set`, `todo`), jamais un plan.

```js
export default function dispatch(input) {
  const ops = [];
  for (const u of input.units) {
    if (u.product === "rs_box" && u.values.box_shape !== "round") {
      ops.push({ op: "add-form", form: "shutter-fit", units: [u.path], why: "the box is not round" });
    }
  }
  return { ops };
}
```

Un script n'a ni horloge, ni nombre aléatoire, ni réseau, ni fichier. La même entrée donne la même sortie. Un script qui échoue laisse le plan déclaré tel quel et fait échouer le contrôle. Une opération hors des droits du script est rejetée et listée. La commande qu'il lit ne porte aucun montant (partie 4 §7.2).

## 6. Les noms des champs du PDF

Chaque cellule a un champ dont le nom est dérivé, stable et unique dans tout le PDF :

```
<form>__s<n>__r<m>__<slot>     une cellule d'une ligne (n la page du bon, m la ligne dans la page, à partir de 1)
<form>__s<n>__c__<slot>        une cellule de l'en-tête
<form>__s<n>__t__<slot>        une cellule des totaux
```

Un groupe de choix est un groupe de boutons radio qui partagent le nom de la zone. Les noms restent uniques quand on fusionne les PDF de plusieurs bons. Un programme qui relit les valeurs, ou qui remplit les mêmes champs depuis un autre système, peut s'y fier.

## 7. Limites des exemples et de ce brouillon

Dites simplement, pour que personne ne soit surpris :

- **Les libellés de codes sont en anglais seulement.** Dans les tables des exemples, le libellé d'un code (`Double glazing 4/16/4`) n'a qu'une langue. Un bon français généré à partir d'un dessin montre les titres et les légendes de cases en français, et les libellés anglais de la légende. La fiche porte d'entrée de l'exemple est un gabarit écrit en anglais seulement, donc sa version française se lit pareil.
- **`uses.print` est facultatif.** Un paquet n'a pas besoin d'un dossier `print/` pour générer des bons. Les exemples n'emploient pas `uses.print`. Ne l'utilisez que pour partager une police ou un thème que `print/` contient déjà (partie 4 §2.4).
- **Un bon que seul un répartiteur ajoute demande `when: "false"`.** Aujourd'hui un bon doit avoir un `serves` (partie 4 §3.3). Pour garder un bon hors de la sélection normale, afin que seul le répartiteur l'ajoute, écrivez `"when": "false"`. La fiche de pose `shutter-fit` de l'exemple des fenêtres le fait.
- **Une unité, une entrée.** Couper une unité en plusieurs lignes (une porte à deux vantaux sur deux lignes) n'est pas proposé. Rien n'est envoyé, et un PDF retouché par une personne n'est pas relu (partie 4 §13).

Ensuite : [imprimer votre tarif](print-your-tariff.fr.md) pour les listes de prix et les catalogues, ou [écrire un moteur de rendu d'impression](implementing-a-print-renderer.fr.md) si vous faites du logiciel.
