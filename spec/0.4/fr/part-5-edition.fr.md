# OpenQuote Format 0.4 : partie 5, l'édition du revendeur (brouillon de travail)

Statut : **brouillon de travail 0.4**. Miroir français de [part-5-edition.md](../en/part-5-edition.md), section par section ; le texte anglais est le seul normatif et prévaut en cas de différence.

La partie 5 est un **module facultatif**. Elle dit comment un revendeur fait ses propres documents et son propre catalogue à partir du tarif d'un fournisseur : ce qu'il met en avant, ce qu'il imprime, sous quels noms, avec le logo de qui et à quels prix. Un lecteur de la partie 1 n'en a pas besoin, l'ignore et reste conforme (partie 0 §4.5). Les mots DOIT, NE DOIT PAS, DEVRAIT, PEUT se lisent comme dans la RFC 2119.

Le module repose sur une idée : **le revendeur écrit à côté du tarif, jamais dedans**. Le paquet du fournisseur reste tel qu'il a été publié ; ce que le revendeur décide est dans un document à lui, l'édition, qui se réapplique quand la version suivante du tarif arrive.

Sommaire : 1 Portée et principes · 2 Les deux documents · 3 L'édition · 4 Les noms · 5 Qui signe · 6 Le fichier de paramètres du revendeur · 7 Les options d'un modèle d'impression · 8 Donner un paquet · 9 Faire le document · 10 Le contrôle · 11 Une nouvelle version du tarif · 12 Règles du module d'édition · 13 Hors de la 0.4

---

## 1. Portée et principes

### 1.1 Ce que cette partie définit

- l'**édition**, les choix d'un revendeur pour un tarif (§3), et les noms qu'elle donne (§4) ;
- qui signe un document, et le droit d'en retirer le nom du fournisseur (§5) ;
- le **fichier de paramètres du revendeur**, le seul fichier où il garde tout (§6) ;
- les **options** qu'un modèle d'impression offre à son utilisateur (§7) ;
- le paquet qu'un revendeur donne à quelqu'un (§8) ;
- ce qu'un programme fait pour faire un document à partir d'une édition (§9), pour le contrôler (§10) et pour suivre les versions du tarif (§11).

Elle ne définit ni écran, ni éditeur, ni mise en page, ni format de fichier autre que JSON.

### 1.2 Principes

1. **Aucun prix ne change.** Une édition ne change jamais un calcul (partie 1 §11) ni un montant du tarif. Elle choisit les montants que l'on montre.
2. **Une édition n'interdit rien.** Pour retirer un produit ou une option de ce qui peut être chiffré, il y a les restrictions (partie 1 §13.3). Un élément qu'une restriction masque ne s'imprime pas, quoi que dise l'édition.
3. **Un prix d'achat n'est jamais montré.** Aucun document et aucun paquet donné ne contient de prix d'achat, de remise ni de coefficient (§8, §9.3).
4. **Un seul nom partout.** Un nom donné par le revendeur sert dans le catalogue, le configurateur, le devis et les documents. Les identifiants et les commandes gardent ceux du fournisseur (§4.3).
5. **Plusieurs langues dès le départ.** Tout texte écrit par un revendeur peut avoir une valeur par langue.
6. **Un document dit d'où il vient.** La version du tarif, sa période, la date d'impression et une référence sont sur chaque page (§9.4).
7. **Ouvert, pas verrouillé.** Les documents sont du JSON lisible. Ce que cette partie appelle bloqué, interdit ou figé engage un programme conforme ; ce n'est pas une protection technique.

### 1.3 Termes de cette partie

**édition** : le document du §3. **fichier de paramètres du revendeur** : le document du §6. **marque** : une entrée de `marks`, une cible et ses usages (§3.2). **signature** : le nom et le logo que porte un document (§5). **marque blanche** : une signature sans le fournisseur. **document neutre** : un document sans le fournisseur et sans le revendeur. **réseau** : l'enseigne sous laquelle travaillent plusieurs revendeurs. **option d'un modèle** : un choix qu'un modèle d'impression offre à son utilisateur (§7) ; ce n'est pas une option d'un produit. **moteur d'édition** : un moteur de rendu d'impression qui met en œuvre cette partie (partie 0 §4.2). **paquet donné** : un paquet avec une édition dedans, fait par un revendeur pour quelqu'un d'autre (§8).

### 1.4 Un petit exemple

Un revendeur vend un volet d'un fournisseur sous un nom à lui, et imprime ses favoris à ses prix de vente :

```json
{ "oqf": "0.4",
  "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "marks": [ { "target": { "product": "vr_alu37" }, "uses": ["favorite"] } ],
  "names": { "en": { "products.vr_alu37.label": "Comfort shutter 37" } },
  "identity": { "signature": "both" },
  "print": { "content": "favorites", "prices": "sale" } }
```

Le tarif n'est pas touché. Un calcul donne les mêmes montants avec et sans ce fichier.

---

## 2. Les deux documents

| Document | Contient | Qui le lit | Schéma |
|---|---|---|---|
| Édition | les choix pour **un** tarif | le revendeur ; celui qui la reçoit dans un paquet donné (§8) | `schemas/0.4/edition.schema.json` |
| Fichier de paramètres du revendeur | la société, les conditions du revendeur, les habitudes, et **toutes** les éditions | le revendeur seul : il contient des remises | `schemas/0.4/dealer-settings.schema.json` |

Les deux sont en JSON, en UTF-8, et portent `oqf`. Un programme DOIT refuser en entier un document dont il n'accepte pas `oqf`, et NE DOIT PAS en lire une partie (partie 0 §5). Il DOIT garder les membres d'extension (`x-…`) qu'il ne connaît pas et les réécrire quand il enregistre le document : un autre programme peut en avoir besoin.

**Images.** Une image de ces documents (un logo) est écrite dedans, comme une adresse `data:` en base64, de type PNG, JPEG, WebP ou SVG. Ce n'est jamais un chemin ni une adresse du réseau. Un programme qui écrit le fichier DEVRAIT d'abord réduire une grande image ; 600 pixels de large suffisent pour un logo.

---

## 3. L'édition

### 3.1 Membres

| Membre | Sens | Obligatoire |
|---|---|---|
| `oqf` | `"0.4"` | oui |
| `tariff` | le tarif auquel l'édition est destinée : `id` ; et `version`, `contentSha256` (partie 2 §2) et `products`, tels qu'ils étaient quand le revendeur l'a regardé pour la dernière fois (§11) | `id` oui |
| `marks` | ce que le revendeur met en avant, imprime ou écarte (§3.2) | non |
| `names` | les noms donnés par le revendeur (§4) | non |
| `identity` | qui signe (§5) | non |
| `print` | les choix pour les documents (§3.3) | non |
| `locked` | ce qu'un programme ne propose plus de changer (§8.3) | non |
| `company` | l'identité du revendeur (§6.1), **seulement** dans un paquet donné (§8) | non |

Une édition n'a aucun membre pour un prix, une remise ou un coefficient, et un programme NE DOIT PAS en ajouter, même comme membre d'extension (règle E2).

### 3.2 Marques

Une **marque** a une cible, `target`, et ses usages, `uses`. La cible a la forme et le sens de la cible d'une restriction (partie 1 §13.3) : des produits, une option de produits, ou une valeur d'une option.

| Usage | Sens |
|---|---|
| `favorite` | montré en premier, ou dans une liste à part, par un programme qui laisse choisir ; imprimé quand `print.content` vaut `favorites` |
| `print` | imprimé quand `print.content` vaut `marked` |
| `omit` | écarté des documents, quoi que dise `print.content` |
| `x-…` | un usage propre à un programme ; les autres l'ignorent |

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters" },
  "marks": [
    { "target": { "product": "vr_alu37" }, "uses": ["favorite", "print"] },
    { "target": { "range": "renovation" }, "uses": ["print"] },
    { "target": { "property": "operation", "value": ["solar"] }, "uses": ["omit"] } ] }
```

- `favorite` et `print` sont indépendants : un produit peut être l'un sans l'autre.
- Une marque sur une gamme atteint les produits de la gamme et des gammes en dessous.
- `favorite` et `print` sur une option ou une valeur ne choisissent pas de produits : ils ordonnent seulement ce qu'un programme montre. Un document imprime toutes les options d'un produit qu'il imprime, sauf celles qui ont `omit`.
- **Une option écartée est nommée.** Un document qui écarte une option ou une valeur à cause de `omit` DOIT dire que d'autres options existent et les nommer (règle E5). Un prix imprimé « à partir de », ou une phrase sur ce qu'un prix de base ne comprend pas (partie 3 §7.3.1), ne change pas parce qu'une option est écartée.
- Une cible qui ne désigne rien dans le tarif n'est pas une erreur de l'édition : le programme la garde et le signale (§11).

### 3.3 `print`

| Membre | Sens | Défaut |
|---|---|---|
| `model` | l'identifiant d'un modèle d'impression : un de ceux du paquet (partie 3 §3.2), sinon un de ceux du programme | le modèle par défaut du programme, fait pour les éditions |
| `language` | la langue du document, un code de langue parmi ceux du tarif | la langue par défaut du tarif |
| `content` | `all`, `favorites` (les produits marqués `favorite`) ou `marked` (ceux marqués `print`) | `all` |
| `prices` | `sale`, `list` ou `none` (§9.3) | `sale` |
| `options` | les valeurs des options du modèle, par identifiant (§7) | celles du modèle |
| `texts` | par code de langue, les valeurs des options de type `text` et `paragraph` dans cette langue. Le texte employé est celui de la langue du document ou d'une de ses formes courtes (`fr` pour `fr-BE`) ; sinon la valeur de `options` ; sinon le premier que donne la liste de recherche de la partie 1 §2.3 | aucun |
| `colors` | `primary` et `secondary`, écrites `#rrggbb` en minuscules (§9.5) | celles du modèle |

Une option que le modèle n'a pas est gardée et n'est pas employée : le revendeur peut revenir à un autre modèle. Un document où il ne reste rien à imprimer est une erreur que le programme montre, jamais un document vide.

Le choix de quelques pages au moment d'imprimer (« 1-3, 8 ») est un choix de ce moment ; il n'est pas écrit dans l'édition.

---

## 4. Les noms

### 4.1 Forme

`names` associe à un code de langue des textes par clé. Les clés sont celles des catalogues de traduction (partie 1 §2.8) : `tariff.label`, `ranges.<gamme>.label`, `products.<p>.label`, `products.<p>.properties.<id>.values.<valeur>.label` et les autres.

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters" },
  "names": { "en": { "tariff.label": "Comfort collection", "products.vr_alu37.label": "Comfort shutter 37" },
             "fr": { "products.vr_alu37.label": "Volet Confort 37" } } }
```

`names.<code>` est donc le membre `messages` d'un catalogue, et se contrôle comme lui : une clé qui ne suit pas la grammaire est une erreur, une clé qui ne désigne rien dans le tarif donne un avertissement.

### 4.2 Le texte montré

Pour une clé et une langue, un programme construit la liste de recherche de la partie 1 §2.3 et l'applique **d'abord aux noms du revendeur**, seuls. Si le revendeur a un texte pour la clé dans une langue quelconque, c'est un de ses textes qui est montré ; ce n'est que s'il n'en a aucun que les textes du tarif et de ses catalogues servent.

Cela diffère d'une couche de catalogues (partie 1 §2.8), où un texte du fournisseur dans la bonne langue l'emporte sur un texte du revendeur dans une autre. La raison : un produit renommé en français et montré en allemand sous le nom du fournisseur dirait le contraire de ce que le revendeur a décidé. Un programme DEVRAIT dire au revendeur quels noms n'ont pas de texte dans une langue de ses documents.

### 4.3 Où les noms servent

- Un programme qui applique une édition DOIT employer ses noms partout où une personne les lit : listes, configurateur, messages, devis, documents (règle E6).
- Un nom ne change ni identifiant, ni code, ni expression, ni montant. `p.label` ne lit que le tarif (partie 1 §8.4).
- Une **commande** et un **plan de remplissage** portent les identifiants et les textes du fournisseur (parties 2 et 4). Un programme qui applique une édition DOIT calculer sans ses noms pour écrire une commande.
- Les textes des certifications, des performances et des marquages de conformité (partie 1 §4.5, §4.6) NE DOIVENT PAS être renommés : un nom du revendeur pour une de ces clés est refusé avec un message.

---

## 5. Qui signe

### 5.1 La signature

`identity.signature` dit de qui un document porte le nom, le logo et les coordonnées :

| Valeur | Fournisseur | Revendeur |
|---|---|---|
| `both` | montré | montré |
| `supplier` | montré | non montré |
| `dealer` (marque blanche) | **non montré** | montré |
| `neutral` (neutre) | **non montré** | non montré |

`both` est la valeur quand `signature` est absent. Quand le fournisseur est montré, son logo l'est aussi si le modèle en a un, sinon si le tarif en a un : le premier média de `supplier.media` dont le rôle est `icon` (partie 1 §2.4) ; une option du modèle (§7) PEUT cacher le logo et garder le nom.

### 5.2 Le droit de retirer le fournisseur

`dealer` et `neutral` demandent un droit. Il se décide dans cet ordre, la première réponse l'emporte :

1. le membre `whiteLabel` des conditions du revendeur de la couche `supplier` en vigueur à la date d'impression (partie 1 §13) : la décision du fournisseur pour ce revendeur. Quand plusieurs de ces documents le portent, le dernier donné décide ;
2. le membre `supplier.whiteLabel` du tarif (partie 1 §3) : sa décision pour tous les revendeurs ;
3. la **déclaration** du revendeur, `identity.declaration` : `{ "date", "company" }`. Elle ne compte que si `company` est le nom de la société qui signe (§6.1), et n'est pas vide ;
4. rien : le droit est **bloqué**.

| `whiteLabel` | Droit | Effet |
|---|---|---|
| absent, sans déclaration | bloqué | `both` ou `supplier` seulement, tant que le revendeur n'a pas déclaré l'accord du fournisseur |
| absent, avec une déclaration | déclaré | les quatre valeurs |
| `forbidden` | interdit | `both` ou `supplier` seulement, même avec une déclaration |
| `allowed` | possible | les quatre valeurs ; `both` reste le point de départ |
| `required` | obligatoire | `dealer` ou `neutral` seulement |

- Quand le droit ne permet pas la signature demandée, le programme DOIT employer `both` (ou `dealer` quand le droit est `required`), et DOIT le dire à l'utilisateur (règle E3). Quand l'édition ne demande aucune signature, il n'y a rien à dire : `both` s'applique, ou `dealer` quand le droit est `required`. Il ne refuse jamais d'ouvrir l'édition pour cette raison, et ne fait jamais ce changement en silence.
- Un programme NE DOIT PAS écrire une déclaration de lui-même, ni la présenter comme déjà faite : une personne la coche, et le programme note la date.
- Un document de conditions dont la couche n'est pas `supplier` NE DOIT PAS porter `whiteLabel` : personne ne s'accorde ce droit à soi-même.
- La déclaration est une affirmation du revendeur, pas une preuve. Cette spécification ne se prononce pas sur le contrat entre un fournisseur et son revendeur, ni sur les devoirs de celui qui vend un produit sous son propre nom ; pour certains produits, la loi donne au vendeur les devoirs du fabricant.

Les cas de `conformance/0.4/signature.json` couvrent cette table.

### 5.3 Ce qu'un document sans le fournisseur ne montre pas

Avec `dealer` ou `neutral`, un document NE DOIT PAS montrer le nom, le logo, l'adresse, le numéro de téléphone, l'adresse électronique et le site du fournisseur (`supplier` du tarif), ni dans ses pages, ni dans son titre, ses propriétés ou son nom de fichier. Les certifications et les marquages de conformité qui nomment le fournisseur font exception : un programme NE DOIT PAS les retirer en silence ; il les garde et le dit, ou il écarte tout le tableau où ils sont et le dit.

Avec `neutral`, le nom, le logo et les coordonnées du revendeur et de son réseau ne sont pas montrés non plus.

Le contrôle du §10.2 cherche ce qui reste.

### 5.4 Le réseau

`identity.network` est l'enseigne sous laquelle travaille le revendeur : `name`, `logo` (l'un des deux au moins) et `show` (un booléen, `true` quand il est absent). Avec `both` ou `dealer`, un réseau montré prend la place du logo du revendeur : son logo et son nom viennent en premier, puis le nom et les coordonnées du revendeur. Le fournisseur est montré ou non comme le dit le §5.1. Avec `supplier` et `neutral`, le réseau n'est pas montré.

Le réseau est dans l'édition et non dans la société : un réseau le donne à ses revendeurs avec ses couleurs, figé (§8.3), et chaque revendeur garde sa propre société.

---

## 6. Le fichier de paramètres du revendeur

Un revendeur a **un seul** fichier pour tous ses tarifs. Il contient des remises : il est privé, et un programme DOIT le dire là où il permet de l'enregistrer.

```json
{ "oqf": "0.4",
  "company": { "name": "Northern Shutters", "address": "12 Workshop Street\nAB1 2CD Exampleton",
               "phone": "+44 20 7946 0000", "legal": [ { "label": "Company number", "value": "00000000" } ] },
  "conditions": { "demo": [ { "oqf": "0.4", "layer": "dealer", "supplier": "demo",
                              "codes": { "*": { "discounts": ["40", "5"], "coefficient": "2.1" } } } ] },
  "defaults": { "identity": { "signature": "both" }, "print": { "prices": "sale" } },
  "editions": { "demo_shutters": { "oqf": "0.4", "tariff": { "id": "demo_shutters" } } } }
```

| Membre | Sens |
|---|---|
| `company` | le revendeur (§6.1) |
| `conditions` | par identifiant de fournisseur, une liste de documents de conditions, appliqués en couches (partie 1 §13.4) |
| `defaults` | `identity` et `print` pour un tarif ouvert pour la première fois. Une déclaration n'est jamais prise dans `defaults` : elle se fait tarif par tarif |
| `editions` | par identifiant de tarif, son édition. La clé DOIT être le `tariff.id` de l'édition |

### 6.1 `company`

| Membre | Sens | Obligatoire |
|---|---|---|
| `name` | le nom de la société | oui |
| `activity` | ce qu'elle fait, un libellé (partie 1 §2.3) | non |
| `address` | l'adresse postale, avec des retours à la ligne | non |
| `phone`, `email`, `website` | contact | non |
| `legal` | ce que la loi demande d'imprimer : une liste de `{ "label"?, "value" }` (numéro d'immatriculation, numéro de TVA, forme juridique) ; `label` est un libellé (partie 1 §2.3), `value` est un texte | non |
| `logo` | le logo (§2) | non |

Un programme qui ouvre des documents pour son utilisateur PEUT donner la société, les conditions et l'édition à un moteur d'édition au lieu d'un fichier. Les règles de cette partie valent de la même façon.

### 6.2 Où le fichier est gardé

C'est l'affaire du programme : un dossier choisi par l'utilisateur, la mémoire d'un navigateur, un compte. Un programme qui le garde dans un endroit qui peut être effacé, comme la mémoire d'un navigateur, DEVRAIT proposer de l'enregistrer dans un fichier.

---

## 7. Les options d'un modèle d'impression

Un modèle d'impression (partie 3 §3.2) PEUT déclarer ce que son utilisateur peut changer, comme des variables. Un programme construit son formulaire à partir de la déclaration : une nouvelle option ne demande aucun changement du programme. La déclaration est dans le `settings.json` du modèle (partie 3 §4.1), dans trois membres de plus :

| Membre | Sens |
|---|---|
| `options` | la liste des options |
| `optionGroups` | les titres sous lesquels elles sont montrées : `[{ "id", "label" }]` |
| `presets` | des points de départ : `[{ "id", "label", "help"?, "values" }]` |

```json
{ "options": [
    { "id": "contents", "type": "boolean", "label": "Table of contents", "default": true, "group": "content" },
    { "id": "density", "type": "choice", "label": { "en": "Density", "fr": "Densité" }, "default": "normal",
      "values": [ { "id": "normal", "label": "Normal" }, { "id": "compact", "label": "Compact" } ] },
    { "id": "watermark", "type": "text", "label": "Watermark", "example": "Internal use",
      "visibleWhen": { "density": ["normal"] } } ],
  "optionGroups": [ { "id": "content", "label": "Content" } ],
  "presets": [ { "id": "counter", "label": "For the counter", "values": { "density": "compact", "contents": false } } ] }
```

| Membre d'une option | Sens | Obligatoire |
|---|---|---|
| `id` | un identifiant ; un gabarit lit la valeur sous `options.<id>` | oui |
| `type` | `boolean`, `choice`, `text` (une ligne) ou `paragraph` | oui |
| `label`, `help`, `example` | des libellés (partie 1 §2.3) | `label` oui |
| `default` | la valeur quand l'édition n'en donne pas ; vide quand il est absent, pour un texte | oui pour `boolean` et `choice` |
| `values` | les choix, `[{ "id", "label" }]` | pour `choice` |
| `group` | l'identifiant d'une entrée de `optionGroups` | non |
| `visibleWhen` | l'option ne sert que si chaque option nommée a une des valeurs listées | non |

- Une option que `visibleWhen` rend sans objet a sa valeur par défaut, quoi que dise l'édition ; la valeur de l'édition est gardée.
- Une valeur que la déclaration ne permet pas n'est pas employée, le défaut l'est, et le programme le dit.
- `default` DOIT être permis par la déclaration ; `visibleWhen`, `group` et `presets` DOIVENT nommer ce qui existe ; une boucle dans `visibleWhen` est une erreur.
- Un point de départ ne donne que des valeurs : l'appliquer ne change ni les marques, ni les noms, ni la société, ni les textes du revendeur.
- `options` ne donne jamais un montant, et un texte du revendeur est écrit comme du texte, jamais comme du HTML ni comme un gabarit (règle E10).

---

## 8. Donner un paquet

### 8.1 Deux copies

Un revendeur peut garder un paquet avec tout ce qu'il a, ou en donner un à un client, à une agence ou à un prestataire. Ce n'est pas la même chose (un paquet donné sans édition n'est qu'un paquet, et cette partie n'en dit rien, sinon qu'il ne contient pas de conditions non plus) :

| | Copie complète, pour soi | Paquet donné |
|---|---|---|
| Tarif, médias, traductions | oui | oui |
| `print/`, `factory/` | oui | au choix du revendeur |
| Édition | oui | oui |
| Conditions du revendeur, accords particuliers | à côté du paquet, jamais dedans | **jamais** |

Un programme DEVRAIT proposer d'abord le paquet donné, et NE DOIT PAS mettre des conditions, des accords, un prix d'achat ou un fichier de paramètres du revendeur dans un paquet (règle E7).

### 8.2 Le module `edition`

L'édition d'un paquet est le fichier `edition/edition.json`, seul dans son dossier. Le revendeur qui fait le paquet réécrit son manifeste :

- `modules` liste `edition`, et `files` liste `edition/edition.json` avec son empreinte, comme pour tout module (partie 0 §4.5) ;
- les modules retirés ne sont plus dans `modules` ni dans `files` ;
- `oqf`, `tariff` et les fichiers qui calculent (`tariff.json` et son `include`) ne changent pas ; seul un manifeste de la `0.1`, qui n'a pas `modules`, devient un manifeste de la `0.2`. Une commande faite avec un paquet donné passe donc chez le fournisseur par son `contentSha256` (partie 2 §2), qu'un programme DOIT écrire dans une commande faite avec un paquet donné.

Le module `edition` dans le manifeste est ce qui distingue un paquet fait par un revendeur de celui que le fournisseur a publié. Un lecteur de la 0.3 chiffre un paquet donné dont le manifeste et le tarif sont de la 0.3 ou d'avant, puisqu'il ignore un module qu'il ne connaît pas (partie 1 §1.1) ; le schéma du manifeste de la 0.3, dont se sert un validateur, ne connaît pas ce nom.

Dans un paquet donné, l'édition PEUT porter `company`, et son `tariff.id` DOIT être celui du paquet. Un programme qui ouvre un paquet donné NE DOIT PAS remplacer la société de son utilisateur par celle du paquet : c'est la société de l'utilisateur qui signe, et celle de l'édition seulement quand il n'en a pas. Une déclaration trouvée dans l'édition ne compte, comme au §5.2, que si elle nomme la société qui signe.

Un paquet donné contient toujours le tarif, avec le nom du fournisseur et ses prix catalogue, même quand la signature est `dealer` ou `neutral`. Un programme DOIT le dire avant de faire un paquet avec une de ces signatures. Pour donner un document sans le fournisseur, on donne le document.

### 8.3 Choix figés

`locked` liste ce qu'un programme ne propose plus de changer : `marks`, `names`, `company`, `identity`, `identity.signature`, `identity.network`, `print`, `print.model`, `print.language`, `print.content`, `print.prices`, `print.colors`, `print.texts`, `print.options`, ou une seule option, `print.options.<id>`. Un programme montre combien de choix sont figés. C'est une politesse entre gens qui travaillent ensemble, pas une protection (§1.2, principe 7).

**Un réseau et ses agences.** Pour donner son apparence à ses agences, un réseau fait un paquet dont l'édition a `identity.network`, `print.colors` et ce qu'il veut fixer, les liste dans `locked`, et ne porte ni `company` ni `identity.declaration`. Chaque agence l'ouvre avec son propre fichier de paramètres : sa société, ses conditions, sa déclaration.

---

## 9. Faire le document

### 9.1 De l'édition à la page

Un moteur d'édition applique la partie 3 avec ces différences :

1. les produits sont ceux que donne `print.content`, dans l'ordre du tarif, sans ce que `omit` ou une restriction écarte ;
2. les libellés sont ceux du §4.2 ;
3. les gabarits reçoivent les variables du §9.2 ;
4. les montants sont ceux du §9.3.

Sans édition, le document est celui de la partie 3, inchangé : les prix catalogue, et le fournisseur seul. Une édition qui n'a que `oqf` et `tariff` prend les valeurs par défaut des §3.3 et §5.1 : les prix de vente, et les deux noms.

Un programme qui reçoit une édition qu'il ne peut pas appliquer en entier (un modèle ou une option qu'il n'a pas, un type qu'il ne connaît pas) DOIT dire ce qu'il n'applique pas. Il NE DOIT PAS imprimer un document qui montre le fournisseur quand l'édition demande le contraire et en a le droit. Un modèle du fournisseur peut écrire son propre nom, son logo et une liste de produits dans ses gabarits : il ignore l'édition pour cela, et le programme dit pour quoi.

### 9.2 Ce qu'un gabarit reçoit

En plus des variables de la partie 3 §5.5 :

| Variable | Contenu |
|---|---|
| `options` | la valeur de chaque option du modèle (§7), dans la langue du document |
| `brand` | ce que donne la signature : `supplier` et `dealer` (des booléens : montré ou non), `network` (`{ name, logo }` ou rien), `name` et `logo` de celui qui signe en premier : le réseau quand il est montré, sinon le revendeur quand il est montré, sinon le fournisseur ; vides pour un document neutre |
| `company` | la société (§6.1), ou rien quand elle n'est pas montrée |
| `source` | ce que demande le §9.4 : `version`, `validFrom`, `validTo`, `printed`, `reference` |

`tariff.supplier` est vide quand le fournisseur n'est pas montré : un gabarit qui l'écrit directement ne montre rien, plutôt qu'un nom qui ne devrait pas être là. La variable `logo` et les images du fournisseur dans le tarif (`supplier.media`) sont vides aussi. Un nom écrit dans le texte d'un gabarit, d'une page ou d'un pied de page ne se retire pas ainsi : le contrôle du §10.2 le trouve, et le modèle est corrigé.

### 9.3 Quels prix

| `print.prices` | Montants |
|---|---|
| `sale` | les prix de vente du revendeur : `sale`, `saleUnitTotal` et `saleTotal` de la partie 1 §13, calculés ligne par ligne à partir de ses conditions |
| `list` | les montants du tarif, comme dans la partie 3 |
| `none` | aucun montant, et aucun élément qui en contiendrait un |

- Le prix d'achat, les remises et les coefficients DOIVENT être effacés dès que le prix de vente est connu. Ils NE DOIVENT PAS être dans le document, dans un attribut, dans un script, dans un commentaire ni dans les propriétés du fichier (règle E2).
- Avec `sale` et sans conditions pour le fournisseur, le programme NE DOIT PAS présenter les prix catalogue comme des prix de vente : il ne les imprime qu'après avoir dit que ce sont des prix catalogue, et le document le dit aussi.
- La racine du document porte `data-oqf-prices="sale"` ou `"list"`. Les montants sont marqués comme le dit la partie 3 §7.2, `data-amount` étant le montant imprimé. Un prix de base (partie 3 §7.3.1) est la somme des `sale` des mêmes lignes.
- **Un frais facturé au revendeur n'est pas pour le client.** Une option qui a un prix et `lineVisibility: "dealer"` (partie 1 §9.5) donne un prix d'achat et aucun prix de vente. Avec `sale` et avec `none`, elle est laissée de côté, et le programme dit lesquelles. Elle NE DOIT PAS être imprimée comme incluse : le client y lirait une promesse.
- **Un prix écrit en toutes lettres est un prix catalogue.** Une phrase faite à partir d'une forme de prix (partie 3 §7.6 : « 46,00 € par m² ») NE DOIT PAS être imprimée avec `sale`, sauf si son montant a été calculé comme un prix de vente ; le document dit que le prix dépend des dimensions ou des choix. Un pourcentage d'une autre ligne ne PEUT être imprimé que si le même facteur s'applique aux deux lignes.
- **Un montant qu'aucun lecteur n'a donné** (un `manual`, `cell` ou `price_text` : partie 3 §7.4 et §7.5) est un montant du fournisseur. Avec `sale` et avec `none`, il est écarté, et le programme dit lesquels.
- Avec `sale`, le plus petit prix de `from` et de `minimum` (partie 3 §7.3.1) est le plus petit total **de vente** : l'article qui le donne peut ne pas être celui du plus petit total catalogue.
- Un document avec `sale` dont le titre dit que ses prix sont ceux du fournisseur (un « tarif public », par exemple) trompe son lecteur : le programme DEVRAIT avertir quand le titre vient du tarif.

**Un tableau commun à plusieurs produits.** Un document PEUT imprimer une seule fois un tableau d'options que plusieurs produits ont en commun. Quand un de ses montants est le plus petit prix d'un article (partie 3 §7.3.1) et n'est pas le même pour tous ces produits, le texte DOIT dire que c'est le plus petit du groupe (« selon le produit, à partir de 210,00 € ») et NE DOIT PAS dire que c'est le prix de l'article. `data-product` et `data-input` désignent le produit qui le donne. Le document dit à quels produits le tableau s'applique.

### 9.4 Ce que dit chaque page

Chaque page DOIT porter la version du tarif, sa période quand il en a une, la date d'impression et une **référence** : les huit premiers caractères du `contentSha256` du tarif (partie 2 §2). La couverture, s'il y en a une, les porte aussi. Aucune option et aucune signature ne les retire (règle E4). Quand `tariff.version` contient le nom du fournisseur et que celui-ci n'est pas montré, la référence seule la remplace.

Un document ne peut pas savoir qu'un tarif plus récent existe : sa date et sa période sont ce qui renseigne son lecteur.

### 9.5 Couleurs

Un revendeur choisit deux couleurs ; le modèle calcule les autres (fonds, filets, texte sur une couleur). Quelles que soient ces deux couleurs, un moteur de rendu DOIT garder un contraste d'au moins 4,5 pour 1 entre un texte et son fond (WCAG 2.2, critère 1.4.3), en changeant la couleur du texte ou du fond, et DEVRAIT dire qu'il l'a fait. Les couleurs sont données au style par les variables `--oqf-brand-primary` et `--oqf-brand-secondary`.

### 9.6 Isolement

Un document fait à partir d'une édition contient des textes et des images de deux sources qui n'ont pas écrit le programme. Il suit la partie 3 §2.3 et la partie 0 §8. Quand un programme le montre ou l'imprime dans un cadre d'une page web :

- le cadre est isolé (`sandbox`), et sa politique de sécurité du contenu est au moins `default-src 'none'`, avec ce qu'il faut aux styles, aux images et aux polices écrits dans le document ;
- le `sandbox` PEUT avoir `allow-same-origin` et `allow-modals` (pour imprimer depuis la page). Il NE DOIT PAS avoir `allow-scripts` en même temps que `allow-same-origin` : le document pourrait alors retirer sa propre protection ;
- un modèle qui a besoin d'un script est refusé avec un message dans un tel cadre, jamais imprimé incomplet.

### 9.7 Autres sorties

Un programme PEUT aussi écrire le document au format d'un traitement de texte. Il est fait à partir de la même source que les pages, avec les mêmes montants, noms et signature, et les règles des §5.3, §9.3 et §9.4 valent pour lui. Ce fichier peut être modifié : le contrôle du §10 est donc celui du document dont il vient, pas celui du fichier.

---

## 10. Le contrôle

### 10.1 Montants

Le contrôle de la partie 3 §13 s'applique. Avec `data-oqf-prices="sale"`, il reçoit les conditions du revendeur et compare chaque `data-amount` au prix de vente que donne un lecteur. Les conditions ne sont pas écrites dans le rapport, un prix d'achat non plus. Les points 1 à 8 de la partie 3 §13.1 se font sur le document entier, avant que l'utilisateur choisisse des pages.

### 10.2 Ce qui reste d'un nom

Quand le fournisseur n'est pas montré, le contrôle cherche son nom, son adresse, son numéro de téléphone, son adresse électronique et son site, et les autres noms que donne l'utilisateur (une marque, un sigle), sans tenir compte des majuscules ni des accents, dans le texte du document, son titre, ses propriétés et son nom de fichier. Quand le document est neutre, il cherche aussi ceux du revendeur et du réseau. Chacun de ceux qu'il trouve est listé dans `names_left` du rapport : `[{ "text", "count" }]`, et le programme les montre avant d'imprimer.

Un nom dans une image ne se trouve pas : un programme DEVRAIT rappeler à l'utilisateur de regarder les images.

### 10.3 Verdict

`ok` demande aussi que `names_left` soit vide. Un programme PEUT laisser l'utilisateur imprimer quand même, après lui avoir montré ce qui ne va pas ; il NE DOIT PAS dire que le document a passé le contrôle.

---

## 11. Une nouvelle version du tarif

Quand un programme ouvre un tarif dont `version` ou `contentSha256` n'est pas celui de l'édition, il applique l'édition telle quelle et dit à l'utilisateur :

- que le tarif a changé, de quelle version à quelle version ;
- les produits nouveaux par rapport à `tariff.products` et qu'aucune marque ne désigne ;
- les marques et les noms dont la cible n'existe plus. Ils sont gardés tant que l'utilisateur ne les retire pas : un produit peut revenir ;
- que les documents déjà imprimés sont dépassés.

Seuls les membres de `tariff` que l'édition possède sont comparés : avec `id` seul, il n'y a rien à dire, et le programme écrit les autres à la première ouverture. Sans `products`, il ne dit pas quels produits sont nouveaux. Sinon, il n'écrit la nouvelle `version`, le nouveau `contentSha256` et les nouveaux `products` dans l'édition qu'une fois que l'utilisateur l'a vu.

Une édition PEUT s'appliquer à un tarif de la `0.1`, de la `0.2` ou de la `0.3`. Rien du tarif n'est à convertir.

---

## 12. Règles du module d'édition

Un programme qui trouve une infraction la signale avec le numéro de la règle.

| N° | Règle |
|---|---|
| E1 | Une édition ne change aucun calcul ni aucun montant du tarif (§1.2) |
| E2 | Aucun prix d'achat, remise ou coefficient dans une édition, un document ou un paquet donné (§3.1, §8.1, §9.3) |
| E3 | Le fournisseur n'est retiré qu'avec le droit du §5.2 ; une déclaration nomme une société et a une date ; une signature qui n'a pas été employée est dite |
| E4 | La version, la période, la date d'impression et la référence sont sur chaque page, sauf une version qui nomme un fournisseur non montré (§9.4) |
| E5 | Une option écartée d'un document y est nommée (§3.2) |
| E6 | Les noms servent partout où une personne les lit, et nulle part où s'écrit une commande ou un plan ; ils sont sous un code de langue, avec les clés de la partie 1 §2.8 (§4) |
| E7 | Un paquet donné liste le module `edition` et son fichier, et ne contient ni conditions, ni accord, ni fichier de paramètres (§8) |
| E8 | L'édition d'un paquet nomme le tarif de ce paquet ; une cible est bien formée (§3.2, §8.2). Une cible qui ne désigne rien est signalée, pas refusée |
| E9 | Les documents correspondent à leurs schémas et une version ultérieure est refusée en entier ; les membres d'extension sont réécrits ; un logo est dans le fichier (§2) |
| E10 | Rien n'est chargé du réseau, un texte du revendeur n'est jamais lu comme du code, et un cadre n'a jamais à la fois `allow-scripts` et `allow-same-origin` (§7, §9.6) |
| E11 | Un montant montré pour un groupe de produits est annoncé comme celui du groupe (§9.3) |
| E12 | Un document sans le fournisseur ne laisse aucun de ses noms, ou son contrôle échoue (§5.3, §10.2) |

Les cas d'essai sont dans `conformance/0.4/` : `editions/` et `settings/` (des documents valides ou refusés), `signature.json` (§5.2), `names.json` (§4.2) et `packages/` (§8).

---

## 13. Hors de la 0.4

Laissé pour des versions ultérieures : des pages du revendeur insérées entre celles du fournisseur, et des pages du fournisseur déplacées ou remplacées ; une marque blanche décidée gamme par gamme, ou avec une date de fin autre que celle des conditions ; une déclaration signée par le fournisseur ; des marques communes à plusieurs tarifs ; une édition pour un client du revendeur ; la fusion de deux éditions ; des prix TTC dans un document du revendeur ; un éditeur visuel de modèles.
