# OpenQuote Format 0.4 : partie 1, la base (brouillon de travail)

Statut : **brouillon de travail 0.4**. Ce fichier est la **traduction française** du texte normatif anglais [oqf-0.4.md](../en/oqf-0.4.md). En cas de différence, le texte anglais fait foi. C'est la partie 1 de la spécification ; la partie 0 ([part-0-foundations.fr.md](part-0-foundations.fr.md)) donne les références, les termes et les classes de conformité, la partie 2 ([part-2-order.fr.md](part-2-order.fr.md)) la commande, et la partie 3 ([part-3-print.fr.md](part-3-print.fr.md)) le module facultatif d'impression. La partie 4 ([part-4-factory.fr.md](part-4-factory.fr.md)) est le module facultatif d'usine.

Les mots-clés DOIT, NE DOIT PAS, DEVRAIT, PEUT se lisent comme dans la RFC 2119.

OpenQuote Format décrit des **produits configurables et leurs prix** : ce qui peut être choisi, ce qui peut être fabriqué, ce que cela coûte. Il ne décrit pas les écrans : la manière de présenter les choix (listes, vignettes, 3D) est laissée à chaque programme. Un programme qui lit des tarifs s'appelle un **lecteur**.

Le format a été conçu pour les **produits sur mesure** : fenêtres, portes, volets, stores, pergolas, portails, portes de garage. Un tel produit a plusieurs dimensions, beaucoup d'options qui dépendent les unes des autres, qui s'excluent ou qui sont refusées au-delà d'une limite, et un prix calculé à partir de tout cela. Le format donne une place à chacune de ces choses : des propriétés numériques et des grilles à plusieurs axes (§5.3, §7.1), des conditions sur les valeurs et des combinaisons de valeurs (§5.1, §10.1), et des lignes de prix (§9).

Rien dans le format n'est propre à ces produits : il peut donc décrire d'autres produits configurables. Un produit est un ensemble de propriétés, de règles, de prix et de produits contenus, quel qu'il soit. Le vocabulaire d'un métier (ce que signifie une propriété, quels éléments a un type de produit) est publié à part, dans des **profils**.

Sommaire : 1 Documents · 2 Définitions communes (2.7 codes de langue et de pays, 2.8 catalogues de traduction, 2.9 libellés de message) · 3 Document de tarif (3.1 marchés) · 4 Produits et blocs · 5 Propriétés · 6 Composants (des produits dans des produits) · 7 Tables · 8 Expressions · 9 Prix · 10 Règles et messages · 11 Calcul · 12 Résultat · 13 Conditions du revendeur (13.1 accords particuliers, 13.2 leur date) · 14 Cas de conformité · 15 Validation · 16 Hors de la version 0.4

---

## 1. Documents

| Document | Rôle | Schéma |
|---|---|---|
| Document de tarif | Produits, options, règles, tables, prix | `schemas/0.4/tariff.schema.json` |
| Résultat | Ce qu'un lecteur renvoie pour une configuration | `schemas/0.4/result.schema.json` |
| Résultat chiffré | Un résultat après les conditions du revendeur, leurs restrictions et les accords particuliers (§13) | `schemas/0.4/priced-result.schema.json` |
| Cas de conformité | Entrées et résultats attendus livrés avec un tarif | `schemas/0.4/cases.schema.json` |
| Conditions du revendeur | Remises et coefficients, tenus hors du tarif | `schemas/0.4/conditions.schema.json` |
| Accord particulier du fournisseur | Avantages sur le prix d'achat (une promotion, un prix net, un franco), tenus hors du tarif | `schemas/0.4/agreement.schema.json` |

Tous les documents sont en JSON, en UTF-8, sans marque d'ordre des octets.

### 1.1 Paquet

Un tarif est distribué sous forme de **paquet** : un dossier, ou une archive ZIP de ce dossier avec l'extension `.oqf`.

```
manifest.json            required
tariff.json              required, the root tariff document
tariff/*.json            optional, parts included by the root document
conformance/*.json       optional, conformance cases
translations/*.json      optional, translation catalogues declared by tariff.translations (§2.8)
media/**                 optional, images and documents
print/**                 optional, the print module (Part 3)
factory/**               optional, the factory module (Part 4)
edition/**               optional, the edition of a dealer (Part 5)
```

`manifest.json` DOIT contenir `oqf` (version de la spécification), `tariff.id`, `tariff.version` et `files` : un tableau de `{ "path", "sha256" }` pour chacun des autres fichiers du paquet, catalogues de traduction compris (§2.8). Un lecteur DOIT rejeter un paquet dont une empreinte listée ne correspond pas. Une empreinte s'écrit en hexadécimal et se compare sans tenir compte de la casse. `tariff.id` et `tariff.version` du manifeste DOIVENT être ceux de `tariff.json` ; un lecteur DOIT rejeter le paquet dans le cas contraire. Un chemin dans `include`, dans `files` ou dans une archive DOIT être relatif, NE DOIT PAS contenir `..` ni `\`, NE DOIT PAS commencer par `/` ni par une lettre de lecteur ; un lecteur DOIT rejeter le paquet dans le cas contraire. Un lecteur DOIT refuser un manifeste dont il n'accepte pas l'`oqf` (partie 0 §5).

Ce qui ne change jamais pour une `tariff.version` publiée est **ce qui calcule** : `tariff.json` et les fichiers de son `include` ; les corriger est une nouvelle version. Les fichiers de `print/` et de `factory/`, les images et les catalogues de traduction PEUVENT changer sans nouvelle version (partie 2 §2, `tariff.contentSha256`).

**Fichiers non listés.** Dans un paquet dont le manifeste a `"oqf": "0.3"` ou `"0.4"`, un lecteur DOIT rejeter le paquet lorsqu'il a un fichier autre que `manifest.json` que `files` ne liste pas. En `0.1` et `0.2`, un tel fichier donne seulement un avertissement, mais il n'est jamais lu : un `include`, un catalogue de traduction déclaré ou un fichier de conformité non listé n'est pas utilisé, et un tarif qui en a besoin est rejeté. Les fichiers qu'ajoute un système d'exploitation font exception, dans toutes les versions : un fichier ou un dossier dont le nom commence par `.`, `Thumbs.db` et `desktop.ini` ; ils ne sont jamais lus et ne rendent pas un paquet invalide. Un lien symbolique dans un paquet le rend invalide, dans toutes les versions (partie 0 §8).

`manifest.json` PEUT contenir `modules` : un tableau des noms des modules facultatifs que le paquet porte, chacun au plus une fois. Les noms définis sont `print` (partie 3), `factory` (partie 4) et `edition` (partie 5 ; partie 0 §4.5). Un paquet qui a un dossier `print/` DOIT lister `print`, et un paquet qui liste `print` DOIT avoir `print/manifest.json` (partie 3 §2) ; de même, un paquet qui a un dossier `factory/` DOIT lister `factory`, et un paquet qui liste `factory` DOIT avoir `factory/manifest.json` (partie 4) ; et un paquet qui a un dossier `edition/` DOIT lister `edition`, et un paquet qui liste `edition` DOIT avoir `edition/edition.json` (partie 5 §8). Un lecteur NE DOIT PAS refuser un paquet parce qu'il liste un module, ou porte les fichiers d'un module, que le lecteur n'implémente pas : il les ignore (partie 0 §4.2). Les fichiers d'un module sont des fichiers du paquet comme les autres : ils sont listés dans `files` avec leur empreinte et vérifiés comme les autres. Ces règles sur `modules` valent pour un manifeste de la `0.2` ou plus avec `print`, et de la `0.3` ou plus avec `factory`. Celles sur `edition` valent pour un programme qui met en œuvre la partie 5, pour un manifeste de la `0.2` ou plus : un lecteur d'une version antérieure ignore ce module.

Un lecteur DOIT lire un paquet donné sous forme de dossier, et DOIT aussi accepter un document de tarif seul, hors paquet (utile pour les petits tarifs et les tests). La lecture de la forme ZIP est facultative (partie 0 §4.2).

### 1.2 Inclusions

Le document racine PEUT contenir `"include": ["tariff/a.json", …]`. Chaque fichier inclus est un objet JSON qui PEUT contenir `products`, `blocks`, `tables` (des objets, fusionnés par clé) et `ranges`, `discountCodes` (des tableaux, ajoutés dans l'ordre). Une même clé définie deux fois est une erreur : le paquet est rejeté. `basketLines` et `basketRules` (§9.9) s'écrivent dans le document racine seulement. Les fichiers inclus NE DOIVENT PAS contenir `include`. Un fichier inclus PEUT porter des membres `x-` ; ils sont ignorés (partie 0 §4.4).

---

## 2. Définitions communes

### 2.1 Identifiants

Un **identifiant** respecte `^[a-z][a-z0-9_]{0,63}$`. Les produits, blocs, tables, colonnes de table, propriétés, valeurs calculées, constantes, mesures, composants, groupes, lignes, règles et clés de données se nomment par des identifiants. Les mots `true false null if then else match in and or not parent row quantity position index measure performance market item` sont réservés et NE DOIVENT PAS servir d'identifiants. Les noms de fonctions (`min`, `count`, …) ne sont pas réservés : un nom suivi de `(` est un appel, tout autre emploi d'un nom est une propriété, une valeur calculée ou une constante. Un motif `^…$` n'est satisfait que si la chaîne entière le satisfait (un saut de ligne final n'est pas permis).

Une **clé** respecte `^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$`. Les identifiants de tarif, les identifiants de fournisseur, les identifiants de gamme, les codes remise, les noms de profil et les identifiants de cas de conformité sont des clés : elles ne servent jamais de noms dans les expressions. `tariff.version` est une chaîne non vide d'au plus 32 caractères.

Un **identifiant de valeur** (la valeur d'un choix) est une chaîne non vide d'au plus 128 caractères ; elle est comparée comme du texte.

Un **code de sens** est une suite de segments séparés par des points, tel que `dimension.width` ou `installation.built-in` (voir les profils). Un segment contient des lettres minuscules, des chiffres et des traits d'union, jamais un tiret bas ; le premier segment commence par une lettre. Un code de sens a au plus 128 caractères ; il respecte `^[a-z][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$`. Les codes de sens n'apparaissent jamais dans les expressions.

### 2.2 Nombres

Les nombres sont **décimaux**. Un lecteur NE DOIT PAS utiliser la virgule flottante binaire pour les calculer.

- Une **chaîne décimale** respecte `^-?(0|[1-9][0-9]*)(\.[0-9]+)?$`.
- Les montants dans les tables et dans les résultats sont des chaînes décimales.
- Ailleurs, un nombre PEUT s'écrire comme un nombre JSON d'au plus 15 chiffres significatifs, avec ou sans exposant (`1e3`, `1.5e-7`) ; un lecteur le convertit par sa forme décimale la plus courte, dont la valeur est exactement le décimal que le nombre désigne (`0.1` est un dixième, `1e21` est 10²¹).

L'addition, la soustraction et la multiplication sont exactes. La division est arrondie **à la moitié supérieure, à 12 décimales** (une égalité s'éloigne de zéro) ; la division par zéro donne `null`.

Le **texte canonique** d'un nombre n'a ni exposant, ni zéro final dans la partie fractionnaire, ni point décimal final, et s'écrit `0` pour zéro (`12.50` → `12.5`, `-0` → `0`).

### 2.3 Libellés

Un **libellé** est soit une chaîne, soit un objet dont les clés sont des balises de langue (§2.7) et dont les valeurs sont une chaîne ou `{ "simple": string, "technical": string }` (l'une ou l'autre peut manquer).

- `technical` est la formulation du métier ; `simple` est la formulation destinée au client final.
- Une chaîne seule compte comme `technical` dans la langue par défaut du tarif (`tariff.defaultLanguage`) : un tarif écrit dans une seule langue écrit chaque texte comme une chaîne simple (§2.7).
- Pour afficher un libellé dans la langue L (une balise de locale : la langue de l'entrée, §11.1, à défaut la langue par défaut du tarif), un lecteur construit une **liste de recherche** et prend la première entrée qui a un texte :
  1. L elle-même ;
  2. L privée de son dernier sous-élément, de proche en proche, jusqu'à ce qu'il n'en reste qu'un (`fr-Latn-BE`, `fr-Latn`, `fr`) ; un sous-élément d'un seul caractère laissé en fin de balise s'en va aussi (RFC 4647, section 3.4, recherche) ;
  3. la langue par défaut du tarif, puis ses mêmes troncatures ;
  4. la première langue de `tariff.languages`, dans l'ordre de la liste, pour laquelle le libellé a un texte ;
  5. la langue du libellé dont la balise est la plus petite dans l'ordre des points de code Unicode, les balises étant comparées en minuscules.

  Les balises se comparent sans tenir compte de la casse. À chaque étape, l'entrée d'une balise est le texte qu'un catalogue donne pour elle (§2.8), à défaut le texte du libellé lui-même. L'ordre des membres d'un objet JSON n'est pas significatif (RFC 8259). Une entrée « a un texte » lorsqu'elle contient la formulation demandée ou l'autre ; la formulation se choisit comme avant (le public demandé d'abord, `technical` pour une formulation du métier, à défaut l'autre).
- Quand la présente spécification produit un texte à partir d'un libellé (`text` d'un message, `label` d'une ligne, `p.label`), elle utilise la formulation `technical`, à défaut la formulation `simple`. `p.label` se lit dans la langue par défaut, dans le libellé du tarif seulement (§8.4) : aucune expression ne dépend de la langue d'affichage ni d'un catalogue.

Un **libellé de message** est un libellé dont le texte peut lire l'article dont il parle : le `message` d'une règle, `orderCode`, le texte `unavailable` d'une forme de prix (§9.2) et le `message` d'une restriction de marché (§3.1). Ses textes PEUVENT contenir des arguments, `{chemin}` et les formes ICU du §2.9. Tout autre libellé est un texte simple : un `{` y représente lui-même.

### 2.4 Médias

`media` est un tableau de `{ "path", "role"?, "fallback"?, "label"? }`. `path` est relatif à la racine du paquet (`media/led.jpg`) : il NE DOIT PAS commencer par `/` et NE DOIT PAS contenir `..`. `role` vaut `photo`, `icon`, `drawing`, `document` ou `model`. Les médias ne changent jamais un calcul.

Un média de rôle `model` est un modèle 3D au format glTF (`.glb` ou `.gltf` ; un validateur DEVRAIT avertir pour une autre extension). Il PEUT porter `fallback`, le chemin d'une image, soumis aux mêmes règles que `path` : un programme qui ne sait pas montrer le modèle montre l'image. Le modèle et l'image sont deux façons de montrer la même chose, et un programme qui ne connaît ni l'un ni l'autre ignore le média. L'icône d'une valeur (`role` `icon`) peut donc être une image, ou un modèle 3D avec une image de repli :

```json
"media": [ { "path": "media/lock.glb", "role": "model", "fallback": "media/lock.png", "label": "Serrure multipoint" } ]
```

### 2.5 Unités

Les unités sont les codes de la Recommandation 20 de l'UN/ECE, deux ou trois majuscules ou chiffres (`MMT` millimètre, `MTR` mètre, `MTK` mètre carré, `C62` pièce, `KGM` kilogramme). Les longueurs sont en millimètres, sauf indication contraire d'une propriété.

### 2.6 Descriptions

Une **description** est un texte plus long qu'un libellé, qui explique un élément à une personne. Une gamme, un produit, un groupe, une propriété, une valeur de choix, un composant et une ligne PEUVENT porter une `description`. Une description ne change jamais un calcul et n'est pas recopiée dans un résultat : un programme la demande au tarif (le lecteur de référence offre `describe`).

Une description est un **texte** ou un ensemble de **variantes**.

- Un **texte** est une chaîne, ou un objet dont les clés sont des balises de langue BCP 47 et dont les valeurs sont des chaînes. Il a la forme d'un libellé (§2.3) sans les formulations `simple` et `technical` : le public se choisit avec les variantes, ci-dessous. Dans l'objet, chaque clé est une balise de langue (§2.7).
- Un ensemble de **variantes** est un objet qui possède le membre `default`. Ses membres se nomment par des identifiants (§2.1) ; la valeur de chacun est un texte, `false` ou `null`. Ces noms sont RECOMMANDÉS : `simple` (le client final), `detailed` (le métier, le détail technique), `factory` (la fabrication) et `supplier` (la formulation propre du fournisseur). D'autres noms sont permis.

Un texte est l'abréviation de `{ "default": <texte> }`. Les deux formes se distinguent par le membre `default` : un objet qui le possède est un ensemble de variantes, un objet qui ne le possède pas est un texte. Aucune balise de langue ne s'appelle `default` (une balise est faite de deux ou trois minuscules, éventuellement suivies d'une écriture et d'un pays, §2.7), et une variante nommée comme une langue (`fr`) n'est possible qu'à côté de `default`.

Pour produire la description de la variante V dans la langue L, un lecteur procède dans cet ordre :

1. Une description qui est un texte est la réponse, quelle que soit V.
2. Dans un ensemble de variantes, lorsque le membre V est un texte, ce texte est la réponse. Lorsqu'il vaut `false`, il n'y a **pas de description** pour V : `false` signifie « aucune, exprès », et il n'y a pas de repli. Lorsqu'il est absent ou vaut `null`, le membre `default` est pris à sa place et lu par les mêmes étapes (un `default` qui vaut `false` ou `null` ne donne aucune description).
3. Un texte qui est un objet est pris dans la langue L comme un libellé (§2.3, avec la même liste de recherche), et les textes des catalogues sont ceux du §2.8 : la clé de la variante par défaut est `<élément>.description`, celle d'une autre variante `<élément>.description.<variante>`.

### 2.7 Codes de langue, de pays et de locale

Un texte est écrit dans une **langue** ; une règle commerciale appartient à un **pays**. Les deux sont indépendants, et chaque sorte de code ne s'écrit que d'une manière.

| Code | Désigne | Norme | Casse | Exemples |
|---|---|---|---|---|
| langue | une langue seule | ISO 639-1, deux lettres (ISO 639-2/3, trois lettres, seulement si la langue n'a pas de code à deux lettres, comme `fil`) | minuscules | `fr`, `nl`, `de`, `en` |
| pays | un pays seul | ISO 3166-1 alpha-2 | MAJUSCULES | `BE`, `FR`, `CH`, `GB`, `CA` |
| écriture (facultative) | un système d'écriture | ISO 15924, quatre lettres | Titlecase (initiale majuscule) | `Hant`, `Latn` |
| balise de locale | une langue **telle qu'employée dans** un pays | BCP 47 (RFC 5646), restreint comme ci-dessous | langue en minuscules, écriture en Titlecase, pays en MAJUSCULES, reliés par des traits d'union | `fr-BE`, `nl-BE`, `de-CH`, `fr-CA`, `zh-Hant-TW` |

**Règle de lecture.** Les minuscules désignent une langue, les majuscules un pays. Une balise qui a les deux est une langue telle qu'employée dans ce pays : `fr-BE` est le français écrit en Belgique, `fr-CH` le français écrit en Suisse. Un **marché** (§3.1) est toujours un code de pays seul (`BE`) : c'est l'endroit où le produit se vend, pas la manière dont on l'écrit. Un texte n'a jamais pour clé un pays seul : `BE` ne peut pas être la clé d'un texte, car un pays peut avoir plusieurs langues (la Belgique a `nl-BE`, `fr-BE` et `de-BE`). La grammaire d'une **balise de locale** est `<langue>[-<Écriture>][-<PAYS>]`, soit `^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2})?$` ; la langue est dans l'ISO 639-1 et le pays dans l'ISO 3166-1 alpha-2 (les codes attribués, pas les codes réservés). Aucun autre sous-élément du BCP 47 (variante, extension, usage privé) n'est permis.

**Où ils servent.** Une balise de locale est la clé d'un texte dans un libellé (§2.3) ou une description (§2.6), `tariff.defaultLanguage`, un élément de `tariff.languages`, une clé de `tariff.translations`, le `language` d'un catalogue (§2.8) et le `language` d'une entrée (§11.1). Un code de pays est un élément de `tariff.markets`, `tariff.defaultMarket`, `only` et `except` d'une restriction de marché (§3.1), le `market` d'une entrée et d'un résultat, le texte comparé à `market` dans une expression et le `country` d'une adresse postale (partie 2 §2).

**Ce qui est refusé, et pourquoi.**

| Écrit | Refusé parce que |
|---|---|
| `fr_BE` | le séparateur est un trait d'union, jamais un blanc souligné (`fr-BE`) |
| `FR-be`, `Fr`, `fr-be`, `FR` comme langue | mauvaise casse : la langue en minuscules, le pays en majuscules (`fr-BE`, `fr`) |
| `be` comme marché | un pays s'écrit en majuscules (`BE`) ; `be` est le biélorusse |
| `BEL`, `056` comme marché | les codes alpha-3 et numériques ne servent pas : ISO 3166-1 alpha-2 seulement (`BE`) |
| `EU` | pas un pays : c'est un code réservé, pas un code alpha-2 attribué ; énumérer les pays membres |
| `UK` | pas un code ISO 3166-1 : le Royaume-Uni est `GB` |
| `419`, `fr-419` | une région numérique (UN M.49) n'est pas un pays : écrire les pays |
| `xx`, `fr-XX`, `XK` | non attribués dans l'ISO 639-1 ou l'ISO 3166-1 (`XK`, le Kosovo, est attribué par les utilisateurs, pas un code officiellement attribué) |
| `fra` | la langue a un code à deux lettres : `fr` |
| `de-1996`, `x-private` | une variante ou un sous-élément d'usage privé ne fait pas partie du format |

Un valideur vérifie la forme de tous les codes de cette sorte et leur appartenance aux deux listes (un valideur PEUT embarquer les listes ; le lecteur de référence le fait). La comparaison des balises ne tient pas compte de la casse quand un lecteur cherche un texte (§2.3), mais **un document DOIT écrire la casse canonique**.

**Une langue ou plusieurs.** Un tarif écrit dans une seule langue fixe `tariff.defaultLanguage` (`"fr"`, ou `"fr-BE"` pour un texte écrit pour la Belgique) et écrit chaque texte comme une chaîne simple ; ni `languages`, ni clés d'objet, ni catalogues ne sont nécessaires. Une chaîne simple est toujours dans la langue par défaut. Un tarif multilingue liste dans `tariff.languages` toutes les langues dans lesquelles il est livré, la langue par défaut comprise, et donne les textes des autres en ligne (des objets à clés de balises) ou dans des catalogues (§2.8) déclarés par `tariff.translations` ; chaque langue autre que celle par défaut DOIT avoir au moins un texte, en ligne ou dans un catalogue déclaré.

```json
{ "tariff": { "id": "t", "version": "1", "currency": "EUR", "defaultLanguage": "fr" },
  "products": { "store": { "label": "Store banne" } } }
```

```json
{ "tariff": { "id": "t", "version": "1", "currency": "EUR", "defaultLanguage": "fr",
              "languages": ["fr", "fr-BE", "nl-BE"],
              "translations": { "fr-BE": "translations/fr-BE.json", "nl-BE": "translations/nl-BE.json" } },
  "products": { "store": { "label": { "fr": "Store banne" } } } }
```

**Exemple de recherche.** Le tarif est écrit en `fr` (langue par défaut) et un libellé a des textes en `fr` et en `nl-BE`. Une demande en `fr-CH` ne trouve rien en `fr-CH`, prend `fr` (troncature) et donne le texte français. Une demande en `nl-BE` donne le texte néerlandais ; une demande en `nl` ne trouve rien en `nl`, rien d'autre que `fr` du côté de la langue par défaut, et donne donc le texte français (étape 3 du §2.3). Une demande en `fr-BE` quand le catalogue `fr-BE` a le texte donne ce texte, et la même demande pour un autre texte du même tarif se replie sur `fr`.

**La langue et le marché sont indépendants.** Avec la langue `nl-BE` et le marché `BE`, un client belge lit des mots flamands et obtient les règles de la Belgique (l'éco-contribution belge, les options qui s'y vendent). Avec `fr-BE` et `BE`, les règles sont les mêmes et les mots sont ceux du français de Belgique (`châssis` là où `fr` dit `fenêtre`). Avec `fr-BE` et le marché `FR`, une commande française se lit avec des mots belges. La langue ne change que les textes ; le marché ne change que ce qui est disponible et ce que lit une ligne (§3.1).

### 2.8 Catalogues de traduction

Un **catalogue** contient les textes d'une locale (une langue, ou une langue telle qu'employée dans un pays), hors du document de tarif. Plusieurs catalogues, en couches, donnent à chaque pays, chaque distributeur ou chaque revendeur ses propres mots sans toucher au tarif ; le modèle est celui des composants de traduction des grands cadriciels : un catalogue par locale, des clés, une chaîne de repli et des messages à arguments (§2.9).

**Fichier.** Un catalogue est un document JSON `translations/<balise>.json` :

```json
{ "oqf": "0.4", "language": "fr-BE", "review": "machine",
  "messages": { "products.window.label": "Châssis PVC", "products.window.description": "…" } }
```

`language` est une balise de locale (§2.7) ; le nom du fichier est `<balise>.json` avec la même balise, qui est aussi la clé sous laquelle `tariff.translations` le déclare (`"fr-BE": "translations/fr-BE.json"`). `messages` associe une **clé** à un texte. `review` est facultatif : `machine` dit que les textes ont été produits par une machine et pas encore relus par une personne, `human` qu'ils l'ont été ; un programme PEUT l'afficher. Un catalogue PEUT être écrit pour la langue par défaut elle-même : il contient alors des textes que le document n'a pas besoin de porter (de longues descriptions, ce qui garde `tariff.json` léger), ou les mots d'un pays (`fr-BE` quand la langue par défaut est `fr`). Les membres d'extension `x-…` sont ignorés.

**Déclaration et chargement.** `tariff.translations` associe chaque balise de locale au chemin de son fichier (relatif, sans `..`, sans `/` initial, comme un chemin de média). Un lecteur charge exactement les fichiers déclarés et ne parcourt pas le dossier : un fichier de `translations/` qui n'est pas déclaré n'est pas lu et donne un avertissement ; un fichier déclaré qui n'existe pas est une erreur. Les fichiers d'un paquet sont listés dans `manifest.json` avec leur empreinte, comme tout fichier (§1.1) : un catalogue du paquet fait partie du paquet, et un catalogue corrigé est une nouvelle `tariff.version` (§1.1). Un document donné hors paquet (un lecteur qui ne peut pas lire ses fichiers) ne charge aucun catalogue et le dit dans un avertissement.

**Clés.** Une clé est un chemin stable vers un texte. Elle reproduit la structure du document de tarif et nomme les choses par leurs identifiants, jamais par un indice de tableau. Un segment qui est un identifiant du document s'écrit tel quel ; un segment qui peut contenir un point (un identifiant de valeur, de gamme, un code remise, la clé d'une rangée de table) est échappé, `~` devenant `~0` et `.` devenant `~1`.

| Clé | Texte |
|---|---|
| `tariff.label` | le libellé du tarif |
| `discountCodes.<code>.label` | le libellé d'un code remise |
| `ranges.<gamme>.label`, `.description` | une gamme (les identifiants de gamme sont uniques dans l'arbre) |
| `supplier.certifications.<id>.label`, `ranges.<gamme>.certifications.<id>.label` | une certification statique |
| `products.<p>.label`, `.description`, `.orderCode` | un produit |
| `products.<p>.groups.<id>.label`, `.description` | un groupe |
| `products.<p>.properties.<id>.label`, `.description` | une propriété |
| `products.<p>.properties.<id>.values.<valeur>.label`, `.description` | une valeur d'un choix |
| `products.<p>.components.<id>.label`, `.description` | un composant |
| `products.<p>.lines.<id>.label`, `.description` | une ligne |
| `products.<p>.rules.<id>.message` | le message d'une règle |
| `products.<p>.measures.<id>.label` | une mesure |
| `products.<p>.performances.<id>.label`, `.description` | une performance |
| `products.<p>.certifications.<id>.label` | une certification |
| `….properties.<id>.price.unavailable`, `….values.<valeur>.price.unavailable`, `….lines.<id>.price.unavailable` | le texte de `unavailable` d'une forme de prix |
| `….markets.message` | le message d'une restriction de marché (sur un produit, une gamme, une valeur, une ligne, un composant) |
| `tables.<table>.rows.<clé de rangée>.<colonne>` | la colonne de libellé d'une table lue par un `valuesFrom` (la colonne clé donne la rangée) |
| `basketLines.<id>.label`, `.description`, `.price.unavailable` | une ligne de panier (§9.9) |
| `basketRules.<id>.message` | le message d'une règle de panier (§9.9) |
| `blocks.<b>.…` | les mêmes membres qu'un produit, sauf `label`, `description`, `orderCode` ; les textes d'un bloc ont la clé du bloc |

Le texte d'un élément défini dans un bloc a la clé du bloc (`blocks.win_common.properties.opening.label`), pas celle de chaque produit qui l'utilise : une traduction sert tous les produits. Un composant à `positions` a la clé de l'identifiant de base. La formulation d'un libellé est un suffixe : `<clé>` et `<clé>.technical` sont la formulation du métier, `<clé>.simple` la formulation pour le client final. Une description a `<élément>.description` pour sa variante par défaut et `<élément>.description.<variante>` pour une autre (`default` n'est pas un suffixe). Non traduisibles : les identifiants, les codes, `supplier.name`, les unités, `unitText`, `standard`, `reference`, `level`, les libellés de `media`, les expressions et les textes de `visual`.

**Quel texte l'emporte.** Pour chaque balise de la liste de recherche (§2.3), une entrée de catalogue pour cette balise l'emporte sur le texte en ligne de la même balise ; les textes d'un catalogue suivent la même chaîne de repli, de sorte qu'un catalogue `fr-BE` n'a qu'à contenir ce qui diffère de `fr`. Un catalogue donne des textes et rien d'autre : il n'ajoute pas de propriété, ne change pas une variante `false` d'une description (§2.6) et ne change aucun montant, aucune règle, aucun identifiant, l'ordre d'aucune chose. `p.label` et les expressions ne lisent jamais un catalogue (§2.3).

**Couches.** Les catalogues du paquet viennent d'abord. Un programme PEUT fournir d'autres couches au moment de l'évaluation, comme celles d'un distributeur de pays, puis d'un revendeur : la couche la plus tardive l'emporte sur la précédente pour la même balise et la même clé. Une couche a la forme d'un fichier de catalogue et se vérifie comme lui, mais elle n'est pas déclarée et ne fait pas partie du paquet : elle ne change aucune empreinte. Le lecteur de référence reçoit les couches par `loadTariff(chemin, { catalogues })` ou `evaluate(tarif, entrée, { catalogues })`.

**Validation.** Un valideur signale : une erreur pour un catalogue qui n'est pas un objet de la forme ci-dessus, dont le `language` n'est pas une balise de locale ou diffère du nom du fichier ou de la balise sous laquelle il est déclaré, dont un message n'est pas un texte, dont une clé ne suit pas la grammaire ci-dessus (un indice, une mauvaise racine, un mauvais membre) ou est un libellé de message qui n'est pas valide (§2.9) ; un avertissement pour une clé qui suit la grammaire mais ne désigne aucun texte du tarif (l'élément n'existe pas) ; une erreur pour une langue de `tariff.languages` sans aucun texte ; pour chaque langue déclarée, une ligne d'information sur la couverture (textes écrits, textes qui se replient). Un lecteur DEVRAIT offrir la liste des textes traduisibles d'un tarif avec leur texte pour une locale, et la liste de ceux qui n'ont pas de texte pour elle : `oqf i18n extract <tarif> --locale <balise>` et `oqf i18n missing <tarif> --locale <balise>`.

### 2.9 Libellés de message

Un libellé de message (§2.3) se lit de l'une de deux manières, qu'on distingue par le texte lui-même.

**Marqueurs.** Un texte sans argument typé (ci-dessous) n'a que des marqueurs : `{`, un chemin du §8.4 et `}`, sans espace à l'intérieur (`{width}`, `{operation.code}`). Il est résolu dans la portée de l'article au moment où le message est produit. Un nombre est remplacé par son texte canonique (§2.2), `null` par un texte vide, un booléen par `true` ou `false`, un texte par lui-même. Un `{` qui ne commence pas un marqueur, et tout `}` hors d'un marqueur, se représentent eux-mêmes ; il n'y a ni échappement ni guillemetage, une apostrophe est une apostrophe (avec `n` égal à 1.5, `x{{n}}y` donne `x{1.5}y`, et `{ n }` et `{n+1}` ne sont pas des marqueurs). Un nom qui ne se résout pas est une erreur de validation (§15 règle 3).

**ICU MessageFormat.** Un texte qui a au moins un argument typé, `{chemin, type…}`, est un texte ICU MessageFormat, en entier. Le sous-ensemble :

| Forme | Sens |
|---|---|
| `{chemin}` | le texte canonique, comme ci-dessus ; les espaces dans les accolades sont permis (`{ chemin }`) |
| `{chemin, number}` | le nombre dans le format de la locale du texte (séparateur de milliers, marque décimale) ; `{chemin, number, integer}` arrondit à l'entier, `{chemin, number, percent}` multiplie par 100 et ajoute `%` ; une valeur qui n'est pas un nombre donne un texte vide |
| `{chemin, plural, =0 {…} one {…} other {…}}` | choisit selon le nombre : d'abord une branche exacte `=N`, puis la catégorie de pluriel de la locale du texte (`zero one two few many other`, CLDR) ; `other` est obligatoire ; `#` dans une branche est le nombre (moins le `offset:n` s'il est donné), formaté pour la locale ; une valeur qui n'est pas un nombre donne `other` avec un `#` vide |
| `{chemin, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}` | la même chose avec les catégories ordinales |
| `{chemin, select, red {…} other {…}}` | choisit selon le texte de la valeur (sensible à la casse) ; `other` est obligatoire |

Le guillemetage par apostrophe suit l'ICU : `''` est une apostrophe ; une apostrophe devant `{` ou `}` (ou `#` dans un pluriel) protège jusqu'à l'apostrophe suivante, de sorte que `'{'` est une accolade ; toute autre apostrophe est elle-même. Une branche peut imbriquer un autre argument. Une erreur de syntaxe (un `other` manquant, une accolade non fermée, un type inconnu) est une erreur de validation (§15 règle 3).

La **locale d'un texte** est la balise sous laquelle le texte a été trouvé (§2.3) : les règles de pluriel et les formats de nombre sont ceux de cette locale ; un texte français lu pour une demande `fr-BE` a donc les règles de pluriel du français (0 est `one`). Un lecteur utilise les règles de pluriel du CLDR (`Intl.PluralRules` en JavaScript, ou la bibliothèque ICU de son langage). **Pourquoi deux lectures.** Les premiers jets de la 0.1 définissaient `{chemin}` sans échappement ; garder cette lecture pour tout texte sans argument typé laisse ces textes valides et inchangés, tandis qu'un texte qui emploie `plural`, `select` ou `number` est un texte ICU complet. Un texte qui a un argument typé est lu entièrement comme de l'ICU : `{{n}}` y est une erreur et une apostrophe devant une accolade protège.

**Ce qui n'est pas formaté.** Les montants, les quantités et les dates d'un résultat sont bruts : chaînes décimales et nombres (§2.2, §12). Les formater pour l'affichage (symbole monétaire, format de date) est l'affaire du programme, avec la locale de son utilisateur ; seul l'argument `{chemin, number}` d'un libellé de message formate un nombre, avec la locale du texte.

---

## 3. Document de tarif

```json
{
  "oqf": "0.4",
  "tariff": {
    "id": "acme_outdoor", "version": "2026.2", "label": "ACME Outdoor 2026",
    "validFrom": "2026-03-01", "validTo": "2027-02-28",
    "currency": "EUR", "defaultLanguage": "fr", "languages": ["fr", "en"],
    "translations": { "en": "translations/en.json" },
    "markets": ["FR", "BE"], "defaultMarket": "FR",
    "rounding": { "step": "0.01", "mode": "half-up" },
    "defaultDiscountCode": "std"
  },
  "supplier": { "id": "acme", "name": "ACME Outdoor" },
  "discountCodes": [ { "id": "std", "label": "Standard" } ],
  "ranges": [ { "id": "pergolas", "label": "Pergolas", "products": ["bioclim_px"] } ],
  "products": { "bioclim_px": { } },
  "blocks": { },
  "tables": { }
}
```

- `oqf`, `tariff.id`, `tariff.version`, `tariff.currency` (ISO 4217), `tariff.defaultLanguage`, `supplier` et `products` sont obligatoires.
- `supplier` : `id` et `name` sont obligatoires ; `address`, `phone`, `email`, `website` (des chaînes), `media` et `certifications` (§4.6) sont facultatifs, ainsi que `whiteLabel` (`forbidden`, `allowed` ou `required`) : si un revendeur peut retirer le nom du fournisseur de ses propres documents (partie 5 §5.2). Il n'a aucun effet sur un calcul.
- Un code remise a `id` (obligatoire) et `label` ; les identifiants de code remise DOIVENT être uniques. Une gamme a `id` et `label` (obligatoires) ; les identifiants de gamme DOIVENT être uniques dans tout l'arbre.
- `defaultLanguage` et les éléments de `languages` sont des balises de locale (§2.7) ; `languages` est absent pour un tarif écrit dans une seule langue, et lorsqu'il est présent il liste toutes les langues dans lesquelles le tarif est livré et contient la langue par défaut. `translations` associe une balise de locale au catalogue du paquet qui contient ses textes (§2.8). `markets` liste les pays où le tarif se vend (ISO 3166-1 alpha-2, §2.7) ; `defaultMarket`, l'un d'eux, est le marché d'un calcul dont l'entrée n'en nomme aucun ; `marketMode` (`hide`, `block` ou `warn`, `block` par défaut) est l'effet d'une restriction de marché qui n'en choisit pas (§3.1).
- `validFrom` et `validTo` sont des dates du calendrier, écrites `AAAA-MM-JJ` (ISO 8601) ; les deux jours sont compris, et `validFrom` NE DOIT PAS être postérieur à `validTo`. La version qui s'applique est celle qui est valide à la **date de commande au fournisseur**, la date à laquelle le fournisseur enregistre la commande (partie 2 §3).
- `rounding` vaut par défaut le pas `0.01`, le mode `half-up`. `step` est une chaîne décimale supérieure à 0. Modes : `half-up`, `half-even`, `up`, `down` (voir `round` au §8.6). Les montants des résultats s'écrivent avec autant de décimales que `rounding.step` (`"0.01"` → 2, `"0.10"` → 2, `"1"` → 0).
- `basketLines` et `basketRules` (facultatifs, document racine seulement) définissent des frais et des règles qui concernent plusieurs articles d'un devis ou d'une commande à la fois (§9.9).
- `discountCodes` liste les catégories qu'un revendeur associe à des remises. Chaque ligne de prix en porte une (§9.4).
- `ranges` est un arbre de navigation : `{ id, label, description?, media?, certifications?, display?, products?: [identifiants de produit], ranges?: [gammes] }`. Tout est une gamme : l'arbre n'a pas de niveaux nommés, et ce que le métier appelle une famille, une catégorie ou une collection est une gamme à l'intérieur d'une gamme, à toute profondeur. Une gamme contient **soit** des produits **soit** des gammes, jamais les deux non vides (§15 règle 11). `description` est une description (§2.6), `certifications` sont celles de la gamme (§4.6). `display` est une indication facultative pour le programme qui montre la gamme, un mot de lettres minuscules, de chiffres et de traits d'union ; `list`, `images` et `grid` sont RECOMMANDÉS, un lecteur PEUT ignorer l'indication et PEUT prendre en charge d'autres mots. L'arbre n'a aucun effet sur le calcul. Un produit PEUT n'apparaître dans aucune gamme (un produit vendu seulement à l'intérieur d'un autre).

### 3.1 Marchés

Un **marché** est un pays (§2.7) où des produits se vendent. Il porte les règles de ce pays : quelle éco-contribution est due, quelles marques s'appliquent, quelles options s'y vendent. Ce n'est pas une langue : `language` dit comment les textes sont écrits (§2.3), `market` dit ce qui se vend (§2.7).

**Le marché d'un calcul.** L'entrée a un `market` facultatif (§11.1) : un code de pays, ou `null` pour aucun marché. Lorsque l'entrée n'a pas ce membre, le marché est `tariff.defaultMarket`, à défaut aucun (`null`). Le marché est repris dans le résultat sous le nom `market`, lorsqu'il y en a un (§12). Une entrée dont le marché n'est pas un code de pays (§2.7) n'est pas calculée, comme pour les autres membres mal formés du §11.1. Chaque exemplaire d'un composant est calculé dans le marché de son parent.

**Lire le marché.** `market` est un mot réservé (§2.1) : dans une expression, c'est le texte du marché (`'BE'`) ou `null`. C'est une constante du calcul, lisible partout où une expression l'est : `when`, `allowedWhen`, `visibleWhen`, règles, prix, performances, certifications, lignes d'éco-contribution ; ce n'est pas une propriété, ni une propriété de l'étape commande (§5.6), et `parent.market` est la même valeur. `when: "market == 'FR'"` fait de l'éco-contribution française une ligne de ce marché seulement. Un valideur signale par un avertissement un texte comparé à `market` qui n'est pas un code de pays.

**Disponibilité, sans expression.** Une gamme, un produit, un composant, une valeur d'un choix et une ligne PEUVENT porter `"markets"` :

```json
{ "id": "frosted", "label": "Frosted", "markets": { "except": ["BE"], "mode": "hide" } }
{ "id": "acoustic", "markets": { "only": ["FR"], "mode": "warn", "message": "Needs a derogation outside France." } }
```

- exactement l'un de `only` (les pays où l'article est disponible) et `except` (les pays où il ne l'est pas) : une liste non vide de codes de pays, chacun aussi dans `tariff.markets` lorsque cette liste est donnée ;
- `mode` est l'effet lorsque le marché du calcul n'est pas permis : `hide`, `block` ou `warn` ; absent, c'est celui du parent, à défaut `tariff.marketMode`, à défaut `block` ;
- `message` est un libellé de message facultatif (§2.3), traduisible (clé `….markets.message`, §2.8), utilisé par les messages ci-dessous.

**Effets.** Avec un marché (pas `null`) que la restriction ne permet pas :

| Mode | Valeur d'un choix | Ligne | Composant | Produit, et gammes qui le contiennent |
|---|---|---|---|---|
| `hide` | absente de `allowed`, comme avec `allowedWhen` faux ; une saisie explicite pour elle est listée dans `rejected` | non produite | aucun exemplaire, `count` vaut 0, aucun message `component-count` | non listé pour ce marché ; un article de ce produit est `blocked` avec le message intégré `not-sold-in-market` et porte `"hidden": true` |
| `block` | permise ; lorsqu'elle est choisie, le message intégré `not-sold-in-market` (erreur) | produite ; le même message | exemplaires gardés ; le même message | listé avec `available: false` ; l'article a le message `not-sold-in-market`, il est donc `blocked` |
| `warn` | permise et commandable ; lorsqu'elle est choisie, le message intégré `market-warning` (avertissement) | produite ; le même avertissement | exemplaires gardés ; le même avertissement | listé et commandable ; l'article a le message `market-warning` |

Le message a le `message` de la restriction lorsqu'elle en a un, sinon un texte du lecteur ; son `on` est la propriété, la ligne ou le composant.

**Un message par composant.** Un composant restreint avec `block` ou `warn` produit UN SEUL message, quel que soit le nombre de ses exemplaires et quelles que soient ses positions (§6) : le message n'est pas répété par exemplaire ni par position. Son `on` est l'identifiant du composant tel qu'écrit dans le tarif (l'identifiant de base d'un composant à positions), et il porte `instances`, la liste des exemplaires concernés : pour un composant à positions, les identifiants développés (§6) des positions qui ont au moins un exemplaire, dans l'ordre déclaré des positions (`["side_left", "side_right", "side_front"]`) ; pour tout autre composant, les rangs de ses exemplaires, à partir de 1 (`[1, 2, 3]`). Un composant sans exemplaire n'a pas de message. `instances` n'est présent que sur les messages de composants. Dans le libellé de message `message`, le marqueur `{positions}` est le texte de ces positions dans l'ordre déclaré, séparées par `, ` (`left, right, front`), et le texte vide pour un composant sans positions. Lorsque la restriction n'a pas de `message`, le texte par défaut du lecteur est le libellé du composant, suivi de ses positions entre parenthèses s'il en a, de deux-points et de l'effet : `Side screen (left, right, front): not sold in BE` (`block`), `Side screen (left, right, front): requires a derogation in BE` (`warn`). Un marché qui n'est pas dans `tariff.markets` restreint tout produit avec le mode du tarif : le tarif ne s'y vend pas. **Sans marché** (`null`), toute restriction est ignorée, il n'y a aucun message, et le résultat ne dit pas qu'un marché a été appliqué : le résultat est indépendant du marché.

**Héritage.** Une restriction s'applique vers le bas : celle d'une gamme aux produits qu'elle contient et à ses sous-gammes, celle d'un produit à ses valeurs, ses lignes et ses composants. Un produit contenu dans plusieurs gammes n'est restreint par elles que si chacune le restreint (il est atteignable par les autres) ; c'est alors le mode le plus souple d'entre elles qui s'applique ; la restriction du produit lui-même s'applique toujours en plus. (Une restriction de marché sur une gamme limite un chemin d'accès au produit, donc un autre chemin le laisse ouvert ; une restriction des conditions du revendeur, §13.3, vise les produits que la gamme contient, donc une seule gamme suffit.) Un article ne peut pas élargir ce que son parent exclut : un `only` qui liste un pays que son parent exclut est une erreur de validation ; un `except` ne fait que restreindre. Un enfant peut choisir un mode plus strict que son parent (`hide` est plus strict que `block`, lui-même plus strict que `warn`) mais pas plus souple : un `mode` plus souple est une erreur de validation, et un enfant sans `mode` prend celui de son parent. Lorsque plusieurs restrictions s'appliquent à un article, le mode le plus strict l'emporte.

**Liste.** Un lecteur DEVRAIT pouvoir lister les gammes et les produits disponibles pour un marché : ceux qui sont restreints avec `hide` sont écartés, ceux avec `block` ou `warn` sont listés avec leur mode (lecteur de référence : `oqf list <tarif> --market BE`). Les restrictions des conditions du revendeur (§13.3) s'appliquent de la même façon à la liste.

---

## 4. Produits et blocs

Un **produit** est tout ce qui peut être configuré et chiffré. Un **bloc** est un ensemble réutilisable de définitions partagé par plusieurs produits (typiquement tous les produits d'une gamme).

```json
{
  "label": { "fr": { "simple": "Volet roulant rénovation", "technical": "VR rénovation alu 37" } },
  "description": { "default": "Volet roulant de rénovation.", "simple": "Un volet qui se pose sur votre fenêtre existante." },
  "profile": "roller-shutter",
  "use": ["vr_common"],
  "constants": { "max_width": 3100, "colors": ["white", "grey"] },
  "measures": { "weight": { "unit": "KGM", "value": "area * 4.5" } },
  "performances": { "wind_class": { "standard": "EN 13659", "value": "if width > 3000 then '2' else '3'" } },
  "certifications": [ { "id": "ce", "scheme": "CE", "reference": "EN 13659" } ],
  "discountCode": "vr",
  "groups": [ { "id": "operation", "label": "Manœuvre" } ],
  "steps": [ { "id": "choose_operation", "label": "Manœuvre", "groups": ["operation"] } ],
  "properties": [ ],
  "computed": [ ],
  "components": [ ],
  "rules": [ ],
  "lines": [ ],
  "orderCode": "VR-{width}x{height}",
  "visual": { "type": "shutter/roller", "width": "width" }
}
```

Un bloc a les mêmes membres, sauf `label`, `description`, `profile` et `orderCode`. Un groupe a `id` (obligatoire), `label` et `description` (§2.6). `steps` est le parcours de saisie du produit (§5.7). Un produit DEVRAIT avoir un `label` ; `description` est une description (§2.6) ; les `measures` sont décrites au §4.4, les `performances` au §4.5, les `certifications` au §4.6 et `visual` au §12.1.

### 4.1 Définition effective

La **définition effective** d'un produit se construit en prenant, dans l'ordre, chaque bloc nommé dans `use` (le `use` d'un bloc d'abord, récursivement), puis le produit lui-même :

- `groups`, `properties`, `computed`, `components`, `rules`, `lines` sont concaténés dans cet ordre ;
- `constants` sont fusionnées ; une définition ultérieure remplace une définition antérieure de même nom ;
- `measures` et `performances` sont fusionnées par identifiant de la même manière ;
- `certifications` sont fusionnées par identifiant de certification : une définition postérieure remplace une définition antérieure de même identifiant et garde sa place, les autres sont ajoutées à la fin ;
- `visual` se construit membre par membre (§12.1) ;
- `discountCode` : celui du produit, sinon celui du dernier bloc qui en définit un.

Un bloc atteint plusieurs fois (par des chaînes `use` différentes, ou deux fois dans une même liste `use`) n'est pris qu'une fois, à la première position où il est atteint.

Les chaînes `use` NE DOIVENT PAS être circulaires. Après fusion, les identifiants des propriétés, des valeurs calculées, des constantes et des composants DOIVENT être uniques ensemble (un composant avec `positions` compte pour son identifiant et pour chaque identifiant développé, §6) ; les identifiants de ligne DOIVENT être uniques, et DOIVENT différer des identifiants des propriétés (la ligne d'une propriété a l'identifiant de la propriété, §9.1) ; les identifiants de règle DOIVENT être uniques ; les identifiants de groupe DOIVENT être uniques.

### 4.2 Constantes

`constants` associe un identifiant à un scalaire JSON (nombre, chaîne, booléen, null) ou à un tableau de scalaires (une **liste**, utilisable seulement à droite de `in` : tout autre emploi est une erreur de validation, §15 règle 3). Un nombre s'écrit comme un nombre JSON, jamais comme un texte : `"price_per_m2": 71.67`, pas `"price_per_m2": "71.67"`. Le texte `"71.67"` est un texte, il n'y a pas de conversion implicite (§8.3), et tout calcul qui l'utilise donne `null`. Les constantes permettent aux produits d'une même gamme de différer tout en partageant un bloc : bornes, couleurs permises, données techniques.

### 4.3 Valeurs calculées

`computed` est un tableau de `{ "id", "expr", "label"?, "semantic"? }`. Une valeur calculée est une expression nommée. Sa valeur à un instant donné est la valeur de son expression à cet instant (une macro, sans état propre). Les valeurs calculées NE DOIVENT PAS dépendre d'elles-mêmes, directement ou par d'autres valeurs calculées.

### 4.4 Mesures

Une **mesure** est une grandeur de l'article configuré qui n'est pas un prix : un poids, une surface, un volume, un nombre de pièces. `measures` associe un identifiant à `{ "unit", "value", "label"? }` :

```json
"measures": {
  "weight": { "unit": "KGM", "label": "Poids",
              "value": "lookup(glass_kg, glass, kg_m2) * width * height / 1000000 + frame_kg" }
}
```

- `unit` est obligatoire : un code de la Recommandation 20 de l'UN/ECE (§2.5). Un identifiant de mesure DOIT avoir la même unité partout dans le tarif (§15 règle 11) : `weight` est toujours `KGM`.
- `value` est obligatoire : une expression (§8) dont la valeur est la mesure d'**une unité de l'article lui-même**, ses composants exclus. Elle lit les propriétés, les valeurs calculées et les constantes, et PEUT lire les exemplaires de ses composants comme le fait une ligne (`c.<name>` et les agrégats du §8.6, §6). Elle NE DOIT PAS lire une mesure (`measure.<id>`), directement ou par des valeurs calculées, ni une propriété de l'étape `order` (§5.6) : les mesures additionnent elles-mêmes leurs exemplaires. Une valeur qui n'est pas un nombre vaut `null`.
- `label` est un libellé (§2.3).

**Calcul.** Les mesures d'un article se calculent après ses composants et avant ses messages et ses lignes (§11.2 étape 4), de sorte que les règles, les lignes, `orderCode` et `visual` puissent les lire, ainsi que les marqueurs de messages, avec `measure.<id>` (§8.4). Une ligne de forme `rate` (§9.2) chiffre une mesure ; la contribution écologique au kilogramme en est l'exemple usuel (§9.7).

**Totaux.** Pour un article et un identifiant de mesure, la **valeur** est la valeur propre de l'article (0 lorsque l'article ne définit pas cet identifiant) plus le **total** du même identifiant de chaque exemplaire de chacun de ses composants ; le **total** est la valeur × `quantity` (§8.4). Les nombres sont exacts et non arrondis (§2.2). Un article qui ne définit pas la mesure mais dont les exemplaires la définissent la possède, avec une valeur propre de 0. Si une valeur est `null`, la valeur et le total de l'article sont `null`, et ceux de ses parents aussi. `measure.<id>` lit la **valeur** (une expression multiplie par `quantity` lorsqu'elle a besoin du total). Une mesure ne se lit que dans un article qui la définit (§8.4) : pour lire le poids de l'ensemble dans un parent qui n'ajoute rien de lui-même, le parent définit `"value": "0"`.

Le résultat les liste dans `measures` (§12). Un bloc PEUT définir des mesures.

### 4.5 Performances

Une **performance** est une caractéristique de l'article configuré que le fournisseur annonce : un coefficient de transmission thermique, un facteur solaire, un affaiblissement acoustique, un classement, une charge. C'est un paramètre du produit qu'un programme montre à part des options (un panneau de performances, une comparaison) et qui voyage avec l'article configuré. `performances` associe un identifiant à `{ "value", "unit"?, "unitText"?, "standard"?, "label"?, "description"? }` :

```json
"performances": {
  "uw":       { "label": "Coefficient thermique Uw", "unitText": "W/(m²·K)", "standard": "EN ISO 10077-1",
                "value": "grid(uw_by_size, glazing, width)" },
  "acoustic": { "label": "Affaiblissement acoustique Rw+Ctr", "unit": "2N", "standard": "EN ISO 10140",
                "value": "match glazing { 'double' => 32; 'acoustic' => 40 }" },
  "aev":      { "label": "Classement air, eau, vent", "standard": "EN 12207, EN 12208, EN 12210",
                "value": "'A*4 E*7B V*A2'" }
}
```

- `value` est obligatoire : une expression (§8). Elle lit les propriétés, les valeurs calculées et les constantes de l'article, ses mesures (`measure.<id>`, §4.4) et les tables, et PEUT lire les exemplaires de ses composants comme le fait une ligne (`c.<name>` et les agrégats du §8.6). Elle dépend de la configuration comme toute autre expression : un choix de vitrage, une table selon la taille. Sa valeur est un **nombre** (`1.3`), un **texte** (un classement tel que `RC2` ou `A*4 E*7B V*A2` ; un texte littéral s'écrit entre apostrophes dans l'expression, `"'RC2'"`) ou `null`. Toute autre valeur (un booléen) vaut `null`. `null` signifie que la performance est inconnue pour cette configuration (une taille hors de la table, une option qui ne l'annonce pas) ; elle est rapportée comme `null`, jamais comme zéro. Elle NE DOIT PAS lire une performance (`performance.<id>`), directement ou par des valeurs calculées, ni une propriété de l'étape `order` (§5.6) : une performance ne dépend pas d'une autre, et elle ne change pas d'une étape à l'autre.
- `unit` est un code de la Recommandation 20 de l'UN/ECE (§2.5), tel que `2N` (décibel) ou `KMH` (kilomètre par heure). `unitText` est l'unité écrite sous forme de texte, pour une unité qui n'a pas de code dans la Recommandation ou dont l'auteur ne connaît pas le code (`W/(m²·K)`) ; c'est un texte d'affichage, un programme ne l'interprète pas. L'un des deux est RECOMMANDÉ pour une valeur numérique qui a une unité ; un nombre sans dimension (un facteur solaire) et un classement en texte n'en ont pas. Un identifiant de performance DOIT avoir la même `unit` et le même `unitText` (l'absence d'un membre égale l'absence de l'autre) partout dans le tarif (§15 règle 11) : `uw` est toujours `W/(m²·K)`.
- `standard` est la norme ou la méthode d'essai sous laquelle la valeur est annoncée (`EN ISO 10077-1`), un texte. `label` est un libellé (§2.3) et `description` une description (§2.6) ; ni l'un ni l'autre n'est recopié dans le résultat (un programme les demande au tarif, comme le libellé d'une mesure).

**Pas d'agrégation.** Contrairement à une mesure (§4.4), une performance appartient à l'article qui la définit. Rien n'est additionné et rien n'est recopié des exemplaires des composants vers leur parent : chaque exemplaire rapporte ses propres performances dans son propre résultat, et le parent ne rapporte que celles qu'il définit. Un parent qui veut la performance d'un enfant la lit avec `c.performance.<id>` (§8.4), comme il lit tout autre nom du premier exemplaire.

**Calcul.** Les performances d'un article se calculent juste après ses mesures (§11.2 étape 4), de sorte que ses messages, ses lignes, `orderCode` et `visual` puissent les lire avec `performance.<id>` (§8.4), ainsi que les marqueurs de messages : une règle « Uw ne doit pas dépasser 1,3 pour cette gamme » s'écrit `"when": "performance.uw > 1.3"`. Aucune définition de propriété, aucun membre de composant (`presentWhen`, `visibleWhen`, `bind`) et aucune mesure ne lit une performance : ils sont calculés avant elle (§15 règle 5). Une performance ne se lit que dans l'article qui la définit ; un enfant ne voit jamais les performances de son parent (`parent.performance.<id>` vaut `null`, comme pour les mesures, §4.4). Une performance ne change aucun prix ni aucun total, sauf si une ligne la lit.

Le résultat les liste dans `performances` (§12). Un bloc PEUT définir des performances. Les profils recommandent des identifiants, des unités et des normes pour chaque métier (`profiles/`).

### 4.6 Certifications

Une **certification** est une marque, un certificat ou une déclaration de conformité que porte le fournisseur, une gamme ou un produit : le marquage CE avec sa norme harmonisée, une marque de qualité nationale, un label énergétique ou acoustique, un certificat de système de management, un label de qualité de laquage. C'est un fait structuré qu'un programme montre sous forme de pastille ou de logo, et qui voyage avec l'article configuré. `certifications` est un tableau de `{ "id", "scheme", "label"?, "reference"?, "level"?, "validTo"?, "media"?, "url"?, "when"? }` :

```json
"certifications": [
  { "id": "ce", "scheme": "CE", "label": "Marquage CE", "reference": "EN 14351-1",
    "media": [ { "path": "media/ce.svg", "role": "icon" } ] },
  { "id": "acotherm", "scheme": "ACOTHERM", "level": "Th11 AC1", "validTo": "2027-12-31",
    "when": "glazing in ['triple', 'acoustic']" }
]
```

- `id` est un identifiant (§2.1), unique dans sa liste. `scheme` est obligatoire : le code du schéma de certification, en lettres majuscules, chiffres et traits d'union, d'au plus 64 caractères (`CE`, `NF`, `ACOTHERM`, `ISO-9001`, `QUALICOAT`). Les codes sont libres, comme ceux des éco-organismes (§9.7) ; un fournisseur ou un profil peut en publier une liste.
- `reference` est la norme ou le numéro du certificat (`EN 14351-1`, un numéro de certificat) ; `level` est la classe ou le niveau obtenu, un texte (`Th11 AC1`) ; `validTo` est le dernier jour de validité, `AAAA-MM-JJ` (§3). Un lecteur recopie `validTo` et ne lit jamais l'horloge : c'est le programme qui montre ou commande qui le compare à sa propre date.
- `label` est un libellé (§2.3). `media` sont des médias (§2.4) ; le logo de la marque est un média de rôle `icon`. `url` est un texte, l'adresse du certificat ou du schéma. Ni `media` ni `url` ne sont recopiés dans le résultat.
- **Où elle s'écrit.** `certifications` est un membre de `supplier`, d'une gamme (§3), d'un produit et d'un bloc. Celles du fournisseur et des gammes sont **statiques** : elles décrivent l'entreprise ou la gamme, NE DOIVENT PAS avoir de `when`, et un programme les lit dans le tarif ; elles ne sont recopiées dans aucun résultat. Celles d'un produit et d'un bloc décrivent l'article configuré.
- `when` est une expression, vraie en son absence. Elle se lit comme le `when` d'une ligne : propriétés, valeurs calculées, constantes, `quantity`, mesures, performances et exemplaires. Elle NE DOIT PAS lire une propriété de l'étape `order` (§5.6) : les certifications ne changent pas d'une étape à l'autre. La certification **s'applique** à l'article configuré quand `when` vaut `true` ; elle peut dépendre de la configuration (la marque NF seulement sous une certaine taille, un label seulement avec un certain vitrage).

La définition effective fusionne les certifications des blocs et du produit par `id` (§4.1). Les certifications du fournisseur et des gammes ne font pas partie de la définition effective d'un produit. Comme pour les performances, les certifications d'un exemplaire sont celles de son propre produit : rien n'est recopié entre les exemplaires et leur parent. Une certification ne change aucun prix ni aucun total.

Le résultat liste celles qui s'appliquent dans `certifications` (§12).

---

## 5. Propriétés

Une **propriété** est ce que l'utilisateur choisit ou saisit.

```json
{ "id": "operation", "type": "choice", "label": "Manœuvre", "group": "operation",
  "semantic": "operation", "stage": "quote", "required": true,
  "visibleWhen": "true", "discountCode": "motor",
  "default": [ { "when": "width > 2000", "value": "radio" }, { "first": true } ],
  "values": [
    { "id": "strap", "label": "Sangle", "allowedWhen": "width <= 2000" },
    { "id": "radio", "label": "Moteur radio", "code": "MR", "semantic": "operation.motor.radio",
      "data": { "torque": 20 }, "price": "129.00" }
  ] }
```

Membres communs :

| Membre | Sens | Défaut |
|---|---|---|
| `id` | identifiant | obligatoire |
| `type` | `choice`, `number`, `boolean`, `text` | obligatoire |
| `label`, `group`, `semantic`, `media` | présentation | — |
| `stage` | `quote` ou `order` (§5.6) | `quote` |
| `prompt` | `recommended` ou `optional` : avec quelle insistance le parcours de saisie demande la propriété (§5.7) | `recommended` |
| `visibleWhen` | expression ; la propriété n'existe que lorsqu'elle vaut `true` | `true` |
| `required` | booléen ou expression | `false` |
| `default` | candidates (§5.5) | aucune |
| `price` | prix de la propriété elle-même (§9.2) | aucun |
| `discountCode` | code des lignes que cette propriété produit | hérité |
| `lineVisibility` | `customer` ou `dealer` : visibilité des lignes que cette propriété produit (§9.5) | `customer` |
| `net` | booléen : les lignes que cette propriété produit sont nettes (§9.1, §13) | `false` |

Partout où un membre accepte une expression, un `true`, un `false` ou un nombre JSON est accepté comme littéral, et une chaîne est une expression (§8).

### 5.1 `choice`

`values` est un tableau ordonné de valeurs ; `valuesFrom` les génère à partir d'une table (§5.2). Exactement l'un des deux est obligatoire.

Une valeur a `id` (obligatoire ; identifiant de valeur, unique dans la propriété), `label` (à défaut, l'identifiant est affiché), et éventuellement `code` (code du fournisseur), `semantic`, `media`, `allowedWhen` (expression, `true` par défaut), `data` (objet : identifiant → scalaire JSON ; les clés `code` et `label` sont interdites), `price` (§9.2), `discountCode`, `net` (§9.1 ; il l'emporte sur le `net` de la propriété).

La valeur d'une propriété `choice` est toujours un texte : l'identifiant de la valeur sélectionnée, ou `null`. Il n'y a aucune conversion implicite entre nombres et identifiants de valeur : un nombre, un booléen ou `null` ne désigne aucune valeur, et `text()` (§8.5) convertit un nombre en texte.

### 5.2 `valuesFrom`

```json
"valuesFrom": { "table": "fabrics", "id": "ref", "label": "name", "code": "ref",
                "where": "row.collection == collection", "price": "row.surcharge" }
```

Chaque rangée d'une table `rows` (§7.2) donne une valeur, dans l'ordre de la table : `id`, `label` et `code` nomment des colonnes (`table` et `id` sont obligatoires ; la cellule d'identifiant est convertie en texte comme par `text()`) ; chaque colonne de la rangée dont le nom n'est ni `code` ni `label` devient une entrée de `data`. `p.code` et `p.label` lisent les colonnes nommées par `valuesFrom.code` et `valuesFrom.label` (§8.4). `where` est l'`allowedWhen` de la valeur ; dans `where` et `price`, `row.<column>` lit la rangée, toutes colonnes comprises. Deux rangées NE DOIVENT PAS donner le même identifiant.

### 5.3 `number`

Membres : `unit` (§2.5), `min`, `max` (nombre ou expression), `step` (un nombre JSON supérieur à 0), `integer` (booléen). La valeur est un nombre ou `null`. Un `min` ou un `max` dont la valeur est `null` n'est pas vérifié.

### 5.4 `boolean` et `text`

`boolean` : la valeur est `true` ou `false` ; sans saisie et sans défaut, elle vaut `false`.
`text` : `maxLength` (un entier d'au moins 1, 255 par défaut, compté en points de code Unicode comme le fait `len`) ; la valeur est un texte ou `null`. Le texte vide est un texte : il satisfait `required`.

### 5.5 Défauts

`default` est une **candidate** ou un tableau ordonné de candidates. Une candidate est :

- un scalaire JSON : cette valeur littérale (pour un choix : un identifiant de valeur, qui est un texte) ;
- `{ "value": scalar, "when"?: expression }` ;
- `{ "expr": expression, "when"?: expression }` : la valeur de l'expression ;
- `{ "first": true, "when"?: expression }` (choix seulement) : la première valeur permise dans l'ordre de déclaration.

Une candidate **s'applique** lorsque son `when` est absent ou vaut `true` et, pour un choix, lorsque la valeur qu'elle désigne est permise. Le défaut est donné par la première candidate qui s'applique. Quand aucune ne s'applique, il n'y a pas de défaut : la propriété reste non renseignée (`null`). Rien n'est jamais sélectionné en silence au-delà de ce que disent les candidates, et rien n'est remis en silence : une saisie explicite vide (§11.1) laisse la propriété vide.

### 5.6 Étapes

Une propriété `quote` est nécessaire pour chiffrer et établir un devis. Une propriété `order` n'est nécessaire que pour fabriquer (côté d'évacuation, sortie de câble). Une propriété de l'étape `order` n'est obligatoire que lorsque l'étape de calcul est `order` (§11.1).

Les dépendances vont dans un seul sens, de l'étape `order` vers l'étape `quote` :

- aucune définition d'une propriété de l'étape `quote` ne lit une propriété de l'étape `order` : ni son `visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required` ou `where`, ni le `price` de la propriété ou de ses valeurs ;
- aucune ligne visible du client ne lit une propriété de l'étape `order`, ni dans son prix ni dans son `when` ;
- ni le `presentWhen` ni le `visibleWhen` d'un composant ne lit une propriété de l'étape `order`, et un `bind` dont la propriété cible chez l'enfant est de l'étape `quote` n'en lit pas non plus (un `bind` vers une propriété de l'étape `order` de l'enfant PEUT : une information de fabrication descend) ;
- une propriété de l'étape `order` PEUT lire des propriétés de l'étape `quote`.

Une lecture est une lecture directe, par des valeurs calculées ou par `c.<name>` (§6). Chaque entorse à ces règles est une erreur de validation (§15 règle 6). Une lecture par `parent.` n'est pas vérifiée à la validation (§8.4) ; elle est fermée par une règle de calcul : dans un enfant, `parent.<name>` d'une propriété de l'étape `order` du parent vaut `null` quand l'étape du calcul est `quote`, et a sa valeur quand l'étape est `order`. Une propriété de l'étape `order` PEUT produire des lignes avec `"lineVisibility": "dealer"` (palette renforcée) ; avec la valeur par défaut `customer`, elle NE DOIT en produire aucune.

### 5.7 Parcours de saisie

Un produit que configure une personne a un ordre dans lequel il vaut mieux poser ses questions. Un produit, ou un bloc, PEUT définir `steps` : une liste ordonnée d'étapes du parcours.

```json
"groups": [ { "id": "size" }, { "id": "look" }, { "id": "fitting" } ],
"steps": [
  { "id": "dimensions", "label": "Dimensions", "groups": ["size"] },
  { "id": "appearance", "label": "Aspect", "description": "Couleur et vitrage.", "groups": ["look"] },
  { "id": "installation", "groups": ["fitting"] }
]
```

Une étape du parcours a `id` (obligatoire, un identifiant), `label` et `description` (§2.6), et `groups` : les identifiants de groupes (§4), dans l'ordre où ils doivent être demandés. Les `steps` de la définition effective (§4.1) sont les `steps` des blocs dans l'ordre de `use`, puis ceux du produit, concaténés comme le sont les `groups`.

**Ordre des questions.** L'ordre dans lequel les propriétés doivent être demandées est l'ordre des étapes, puis, dans une étape, l'ordre de ses `groups`, puis, dans un groupe, l'ordre dans lequel les propriétés sont déclarées dans la définition effective. Une propriété qui n'est dans aucun groupe, ou dans un groupe qu'aucune étape ne liste, vient après toutes les autres, dans l'ordre de déclaration. L'ordre des questions n'est pas l'ordre de calcul (§11.2) : il ne change aucune valeur et aucun prix.

**Force d'une question.** Il existe trois forces, chacune tirée d'un membre qui existait déjà ou de `prompt` :

| Force | Comment elle s'écrit | Sens |
|---|---|---|
| obligatoire | `required` vrai (§5) | le calcul signale `required` tant que la propriété est vide (§11.2) |
| recommandée | non obligatoire, `prompt` `recommended` (le défaut) | le fournisseur conseille de la poser ; si elle est sautée, le défaut s'applique (§5.5) |
| facultative | non obligatoire, `prompt` `optional` | elle ne fait pas partie du parcours, et n'est proposée que sur demande (un endroit « plus d'options » du programme) |

`prompt` vaut `recommended` ou `optional` ; il ne change jamais un calcul, un message, une ligne ni une valeur permise. Une propriété `required` est obligatoire quel que soit son `prompt`.

*Informatif.* Le programme qui montre le parcours choisit son mode : un parcours court qui ne pose que les questions obligatoires, ou un parcours plus long qui pose les obligatoires et les recommandées ; les facultatives sont toujours disponibles sur demande. Le format donne la force de chaque question, et l'écran décide quoi en faire.

**Chiffrer n'est pas commander.** Être obligatoire pour **chiffrer** (connaître le prix) n'est pas être obligatoire pour **commander**. Cela s'écrit avec `required` et l'étape de calcul (§5.6) : une propriété `required` de l'étape `quote` est nécessaire pour chiffrer ; une propriété `required` de l'étape `order` n'est nécessaire que pour commander et ne retient pas le devis. Par exemple, le côté d'ouverture d'une fenêtre n'est pas demandé au devis et est nécessaire pour fabriquer :

```json
{ "id": "opening_side", "type": "choice", "group": "fitting", "stage": "order",
  "required": true, "prompt": "recommended",
  "values": [ { "id": "left" }, { "id": "right" } ] }
```

Calculée à l'étape `quote`, cette propriété n'est pas obligatoire et le prix est complet ; calculée à l'étape `order`, elle est obligatoire. Dans les deux cas le prix est le même.

**Résultats.** Pour un produit qui a des étapes de parcours, le résultat les liste, avec l'indication que chacune est complète ou non (§12). Une étape du parcours est **complète** quand aucune de ses propriétés n'est obligatoire et vide à l'étape calculée : une propriété compte quand elle est dans un des groupes de l'étape, est visible, est obligatoire (le message `required` du §11.2 serait donné) et a la valeur `null`.

*Informatif.* Le format n'a aucune fonction qui donne « la question suivante » : choisir une valeur change le résultat (§11), et l'écran passe alors à la question suivante du parcours, ou à l'étape suivante quand `complete` dit que l'étape est faite. Ce qui vient ensuite est une décision de l'écran, d'après l'ordre ci-dessus et le résultat.

---

## 6. Composants (des produits dans des produits)

Un produit PEUT contenir d'autres produits : une pergola contient des stores latéraux, une fenêtre contient un volet. Chaque endroit où un produit peut se placer est un **composant**.

```json
{ "id": "left_screen", "label": "Store côté gauche", "semantic": "side.left",
  "accepts": ["screen_zip"], "min": 0, "max": 1,
  "bind": { "width": { "expr": "projection - 120", "locked": true },
            "frame_color": { "expr": "structure_color" } } }
```

| Membre | Sens | Défaut |
|---|---|---|
| `id`, `label`, `semantic` | identité ; `semantic` nomme l'emplacement dans le profil | `id` obligatoire |
| `accepts` | identifiants de produit qui peuvent être placés ici | obligatoire, au moins un |
| `min`, `max` | nombre d'exemplaires que l'utilisateur peut placer, des entiers d'au moins 0 ; `min` NE DOIT PAS être supérieur à `max`, **compté avec son défaut** : un composant avec `"min": 2` et sans `max` est invalide, car `max` vaut `1` quand il n'est pas écrit. `"max": null` signifie **pas de maximum** | `0`, `1` |
| `presentWhen` | expression ; voir ci-dessous | aucun |
| `visibleWhen` | expression ; lorsqu'elle ne vaut pas `true`, le composant n'a aucun exemplaire : les exemplaires de l'entrée ne sont pas utilisés, `count` vaut `0` et aucun message `component-count` n'est produit | `true` |
| `bind` | identifiant de propriété de l'enfant → `{ "expr", "locked"? }` | aucun |
| `positions` | au moins deux identifiants distincts : le composant est répété, une fois par position (ci-dessous) | aucun |
| `assembly` | `"integrated"` ou `"supplied"` : comment l'exemplaire parvient au client par rapport à son parent (**Assemblage**, ci-dessous). Présentation seulement | non précisé |

**Qui décide des exemplaires.**
- Sans `presentWhen`, c'est l'**utilisateur** qui place les exemplaires : l'entrée les liste (§11.1). Moins de `min` est un message d'erreur `component-count` ; les exemplaires au-delà de `max` (quand il n'est pas `null`) sont ignorés et signalés par le même message. Seuls comptent les exemplaires dont le produit est accepté. Un composant qui n'est pas visible ne reçoit pas ce message.
- Avec `presentWhen`, c'est le **tarif** qui décide : il y a exactement un exemplaire lorsque l'expression vaut `true`, aucun sinon. `min` DOIT valoir 0 ou être absent, et `max` DOIT valoir 1 ou être absent (`null` est refusé). L'entrée d'un tel composant liste au plus un exemplaire : les éléments qui suivent le premier sont ignorés et listés dans `ignored` sous la forme `components.<id>[<index>]` (§11.1). Le produit de l'exemplaire est celui que nomme le premier élément s'il est accepté ; sinon cet élément est ignoré et listé de la même façon, et le premier de `accepts` est utilisé. Lorsque l'expression ne vaut pas `true`, les éléments listés dans l'entrée ne sont pas utilisés et pas listés, comme pour une propriété qui n'est pas visible. C'est ainsi qu'une option du parent (« avec store gauche ») apporte un sous-produit.

**Positions.** Un composant PEUT porter `"positions": ["l1", "l2", "w1", "w2"]` (au moins deux identifiants distincts) pour éviter d'écrire plusieurs fois le même composant (les quatre côtés d'une pergola). Il vaut un composant par position, dans l'ordre déclaré, d'identifiant `<id>_<position>` (`store_l1`) et aux mêmes membres. Dans ses `bind`, `presentWhen` et `visibleWhen`, le nom `position` est le texte de la position. L'entrée et le résultat emploient les identifiants développés ; dans le résultat, l'entrée d'un tel composant porte en plus `"of": "store"` (l'identifiant écrit dans le tarif) et `"position": "l1"`. `count(c)`, `present(c)` et les agrégats du §8.6 acceptent l'identifiant développé ou l'identifiant de base (alors toutes les positions, dans l'ordre déclaré des positions, puis des exemplaires) ; `c.<name>` n'accepte que l'identifiant développé (erreur de validation avec l'identifiant de base). Les identifiants développés entrent dans l'unicité des noms (§4.1), et l'identifiant de base aussi. Dans la portée d'un **enfant**, `position` est le texte de la position du composant qui le contient (`null` si ce composant n'a pas de positions, ou si le produit est calculé seul) et `index` est le rang de l'exemplaire dans son composant, à partir de 1 (1 pour un produit calculé seul). Dans une expression de `bind` (portée du parent), `position` est le texte de la position du composant et `index` le rang de l'exemplaire en train d'être lié. `position` et `index` sont des mots réservés (§2.1).

**Assemblage.** Un composant PEUT porter `"assembly"`, qui dit comment ses exemplaires parviennent au client par rapport au parent :
- `"integrated"` : fabriqué et livré **intégré au parent** : le volet roulant d'un ensemble fenêtre-volet, dont le coffre fait partie du cadre de la fenêtre ;
- `"supplied"` : livré **avec le parent**, dans le même article, et posé ou assemblé sur place : les stores latéraux d'une pergola, un moteur livré séparément.

L'absence signifie que le tarif ne le dit pas. Dans les deux cas l'exemplaire appartient à l'article de son parent : ce n'est pas un article à part, il n'est ni commandé ni produit à part, et son prix fait partie du prix de l'article (§9.3). `assembly` n'est **jamais lu par un calcul** : il ne change aucune valeur, aucun prix, aucune mesure, aucun message, aucun statut et aucun visuel, et aucune expression ne le lit. Il sert aux programmes qui montrent l'article (§12.4). Il s'écrit une fois pour le composant : pour un composant avec `positions`, chaque composant développé l'a, et dans le résultat l'entrée du composant le porte (§12). Un fournisseur dont les produits diffèrent (une pergola dont les stores sont intégrés dans une gamme et fournis dans une autre) écrit deux composants, ou deux produits, chacun avec son propre `assembly`.

**Liaison.** `bind` donne des valeurs aux propriétés de l'enfant, calculées dans la portée du **parent**.
- `locked: true` : la propriété de l'enfant prend cette valeur ; l'utilisateur ne peut pas la changer, et une saisie explicite pour cette propriété est signalée dans `rejected` (§12). Une liaison verrouillée dont l'expression donne `null` signifie « pas de valeur », pour tous les types : la valeur est `null` (`false` pour un booléen), l'origine `bound`, il n'y a aucun message ; `required` s'applique toujours. Une liaison verrouillée dont la valeur a un mauvais type pour la propriété (la valeur d'un choix est un texte, §5.1), ou n'est pas une valeur permise d'un choix, donne à l'enfant le message `binding-rejected` (erreur) sur cette propriété, la valeur `null` (`false` pour un booléen) et l'origine `none`. Un nombre ou un texte du bon type qui est hors des bornes de la propriété garde la valeur liée, et `binding-rejected` remplace `out-of-range`.
- sinon la valeur est la première candidate de défaut de l'enfant ; l'utilisateur peut la remplacer.

**Lecture entre niveaux.**
- Dans un enfant, `parent.<name>` lit la portée du parent (`null` quand le produit est calculé seul). À l'étape `quote`, un enfant ne voit pas les propriétés de l'étape `order` de son parent (§5.6). Un enfant ne voit jamais les exemplaires de son parent : une lecture `c.<name>` faite dans la portée du parent à travers `parent.` (par exemple par une valeur calculée du parent qui lit `c.<name>`, lue depuis l'enfant sous la forme `parent.<computed>`) donne `null` ; il en va de même d'une lecture de `parent.measure.<id>`, qui additionne les exemplaires (§4.4), et de `parent.performance.<id>`, qui est calculée après eux (§4.5). `count(c)` et `present(c)` restent lisibles à travers `parent.`, parce qu'ils ne dépendent pas des exemplaires.
- Dans un parent, `count(c)` est le nombre d'exemplaires du composant `c`, `present(c)` est `count(c) > 0`, et `c.<name>` lit la portée du **premier** exemplaire (`null` quand il n'y en a pas). Les agrégats `sum_of(c, e)`, `min_of`, `max_of`, `count_of`, `any_of` et `all_of` (§8.6) lisent les exemplaires de `c` dans leur ensemble.
- Les définitions de propriétés du parent (`visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required`), et les `presentWhen`, `visibleWhen` et `bind` de ses composants, NE DOIVENT PAS lire `c.<name>` ou `measure.<id>` ni utiliser un agrégat, directement ou par des valeurs calculées ; ils PEUVENT utiliser `count` et `present` (d'autres composants pour le `presentWhen` et le `visibleWhen` d'un composant : la présence d'un composant NE DOIT PAS dépendre d'elle-même par `count` et `present`, §15 règle 4). Les règles, les lignes, `orderCode` et `visual` du parent PEUVENT lire `c.<name>` et `measure.<id>` et utiliser les agrégats.
- Les exemplaires sont calculés dans l'ordre effectif des composants, puis dans l'ordre des exemplaires de chacun (§11.2) ; aucun ne dépend d'un autre.

Un enfant est un produit à part entière : ses propres propriétés, règles, lignes, codes remise, et ses propres composants. Il n'y a **aucune limite de profondeur** : un produit contenu peut contenir des produits, qui peuvent contenir des produits. Un même produit PEUT être vendu seul et à l'intérieur d'un composant. Un produit NE DOIT PAS se contenir lui-même, directement ou indirectement.

Un accessoire simple chiffré à l'intérieur du parent s'écrit plus utilement comme une **option** (une propriété avec un `price`). Un composant sert pour ce qui a ses propres options, sa propre faisabilité, ou qui est aussi vendu seul.

---

## 7. Tables

`tables` associe des identifiants à des tables. Une table est une **grille** ou une table de **rangées** (`rows`).

### 7.1 Grille

```json
{ "type": "grid",
  "axes": [ { "id": "height", "values": [1000, 1500, 2000], "lookup": "ceil" },
            { "id": "width",  "values": [800, 1200, 1600],  "lookup": "ceil" } ],
  "values": [ ["120.00", "150.00", "185.00"],
              ["140.00", "176.00", "214.00"],
              ["163.00", "204.00", null] ] }
```

Une grille a **de un à huit axes**. Un axe a un `id` (un identifiant, qui ne sert que de documentation), des `values`, et un `type` :

- `number` (défaut) : les valeurs sont des nombres JSON strictement croissants ; la position se trouve avec `lookup` (ci-dessous) ;
- `text` : les valeurs sont des textes distincts ; la position est la valeur égale à l'argument (casse comprise ; le texte vide est un texte comme un autre), et `lookup`, s'il est présent, DOIT valoir `exact`. Un axe de texte PEUT aussi contenir `null`, une fois parmi ses `values` : c'est la position d'un argument `null` (une propriété non renseignée ou non visible). Sans `null` dans l'axe, un argument `null` donne `null`. Un axe de texte est la façon de faire dépendre une grille d'un choix (la manœuvre, la variante du produit) en plus des dimensions.

`values` est imbriqué sur autant de niveaux qu'il y a d'axes : avec un axe, c'est un tableau plat et `values[i]` est la cellule pour `axes[0].values[i]` ; avec deux axes, `values[i][j]` est la cellule pour `axes[0].values[i]` et `axes[1].values[j]` ; et ainsi de suite, un niveau par axe. Une cellule est un nombre (une chaîne décimale, ou un nombre JSON comme le permet le §2.2) ou `null` (non disponible).

`lookup` choisit la position sur un axe pour un argument `x` :

| Mode | Position |
|---|---|
| `exact` | la valeur d'axe égale à `x` |
| `ceil` (défaut) | la plus petite valeur d'axe ≥ `x` |
| `floor` | la plus grande valeur d'axe ≤ `x` |

Quand il n'existe pas de telle position, ou que l'argument n'a pas le type de l'axe, le résultat est `null` : un argument `null` (un choix non renseigné par exemple) donne `null`, sauf s'il trouve le `null` d'un axe de texte, et un texte pour un axe numérique aussi, même un texte qui ressemble à un nombre comme l'identifiant de valeur `'1'`. Le prix est alors indisponible (§9.3) ; c'est voulu. Il n'y a jamais d'extrapolation.
Une grille à trois axes, dont le premier est un axe de texte (un prix selon la manœuvre, la hauteur et la largeur) :

```json
{ "type": "grid",
  "axes": [ { "id": "operation", "type": "text", "values": ["strap", "radio"] },
            { "id": "height", "values": [1000, 2000] },
            { "id": "width",  "values": [800, 1200] } ],
  "values": [ [ ["100.00", "110.00"], ["130.00", "140.00"] ],
              [ ["200.00", "210.00"], ["230.00", null] ] ] }
```


### 7.2 Rangées

```json
{ "type": "rows",
  "columns": [ { "id": "ref", "type": "text" }, { "id": "torque", "type": "number" } ],
  "key": "ref",
  "rows": [ ["m10", 10], ["m20", 20] ] }
```

`columns[].id`, `columns[].type` et `key` sont obligatoires. Le `type` d'une colonne est `text`, `number` ou `boolean`. Une cellule est une valeur de ce type ou `null` ; une cellule numérique est un nombre JSON ou une chaîne décimale. `key` nomme la colonne qui identifie une rangée ; les cellules de clé DOIVENT être uniques et différentes de `null`.

---

## 8. Expressions

Un seul petit langage sert pour toutes les règles. Il est total : pas de boucle, pas de récursion, pas d'affectation, pas d'horloge, pas de hasard. La même expression avec les mêmes entrées donne la même valeur dans tous les lecteurs.

### 8.1 Valeurs

`null`, booléens, nombres (décimaux), textes. Une **liste** n'existe que comme constante ou comme littéral à droite de `in`. `null` signifie « pas de valeur » : propriété non renseignée, cellule de table manquante, opération impossible.

### 8.2 Grammaire

```
expr     = or
or       = and { "or" and }
and      = not { "and" not }
not      = "not" not | cmp
cmp      = add [ ( "==" | "!=" | "<" | "<=" | ">" | ">=" ) add
               | "in" ( list | add ".." add | path ) ]
add      = mul { ( "+" | "-" ) mul }
mul      = unary { ( "*" | "/" ) unary }
unary    = "-" unary | primary
primary  = number | text | "true" | "false" | "null"
         | "(" expr ")"
         | "if" expr "then" expr "else" expr
         | "match" expr "{" arm { ";" arm } [ ";" ] "}"
         | name "(" [ expr { "," expr } ] ")"
         | path
arm      = ( literal { "," literal } | "else" ) "=>" expr
literal  = [ "-" ] number | text | "true" | "false" | "null"
list     = "[" [ expr { "," expr } ] "]"
path     = name { "." name }
name     = letter { letter | digit | "_" }            (lower-case letters only; function names follow the same rule)
number   = digit { digit } [ "." digit { digit } ]
text     = "'" { any character except ' and \ | "\'" | "\\" } "'"
```

Un nom n'a que des lettres minuscules ASCII, des chiffres et `_` : une majuscule ou une lettre accentuée dans un nom est une erreur de syntaxe. Les espaces (espace, tabulation, saut de ligne, retour chariot) séparent les éléments lexicaux et sont sinon ignorés. Il n'y a pas de commentaires. `if … then … else …` s'étend le plus loin possible vers la droite. Dans un `match`, `else` PEUT n'apparaître que comme dernier bras.

### 8.3 Opérateurs

| Opérateur | Résultat |
|---|---|
| `a + b`, `a - b`, `a * b`, `a / b` | deux nombres → nombre (§2.2) ; sinon `null` |
| `- a` | nombre → nombre ; sinon `null` |
| `a < b`, `<=`, `>`, `>=` | deux nombres → ordre numérique ; deux textes → ordre par point de code Unicode ; sinon `null` |
| `a == b`, `a != b` | toujours un booléen. Égaux lorsque les deux valent `null`, ou que les deux sont des booléens de même valeur, ou que les deux sont des nombres de même valeur numérique (`1.0 == 1`), ou que les deux sont des textes de mêmes caractères (sensible à la casse). Des types différents ne sont pas égaux |
| `a in [x, y, …]`, `a in list_constant` | `true` lorsque `a == x` pour un élément, sinon `false` |
| `a in lo .. hi` | `a >= lo and a <= hi` |
| `not a` | `true` → `false`, `false` → `true`, toute autre valeur → `null` |
| `a and b` | `false` si l'un des deux est `false` ; `true` si les deux sont `true` ; sinon `null` |
| `a or b` | `true` si l'un des deux est `true` ; `false` si les deux sont `false` ; sinon `null` |
| `if c then a else b` | `a` lorsque `c` vaut `true` ; `b` sinon (y compris lorsque `c` vaut `null`) |
| `match x { p1, p2 => a; else => b }` | l'expression du premier bras ayant un littéral `p` tel que `x == p` ; le bras `else` si aucun ; `null` si aucun et pas de `else` |

`and`, `or`, `if` et `match` n'évaluent que les opérandes dont ils ont besoin. Partout où la spécification dit qu'une expression « vaut `true` » (conditions `visibleWhen`, `allowedWhen`, `when`, `required`, `presentWhen`, `where`), `false`, `null` et toute valeur non booléenne comptent comme non vraies.

### 8.4 Noms et chemins

Un chemin à un segment `name` est résolu dans la **portée courante**, dans cet ordre : propriété (sa valeur courante), valeur calculée, constante, `quantity` (la quantité de l'article, un nombre) ; `position` (la position du composant qui contient l'article, un texte, ou `null`) et `index` (son rang dans ce composant, à partir de 1 ; 1 pour un produit calculé seul) sont décrits au §6 ; `market` (le marché du calcul, un texte, ou `null`) est décrit au §3.1. Un nom qui ne se résout en rien est une erreur de validation, jamais un zéro silencieux.

Chemins à deux segments :

| Chemin | Valeur |
|---|---|
| `p.k`, `p` une propriété `choice` | entrée `k` du `data` de la valeur sélectionnée ; `p.code` et `p.label` lisent son `code` et son libellé (§2.3 : la formulation technique dans la langue par défaut, lue dans le document seulement, jamais dans un catalogue ; l'identifiant lorsque la valeur n'a pas de libellé) ; `null` lorsque rien n'est sélectionné ou que la valeur sélectionnée n'a pas cette entrée. Une clé `k` qu'aucune valeur de `p` n'a est une erreur de validation |
| `c.name`, `c` un composant | `name` résolu dans la portée du premier exemplaire de `c` ; `null` sans exemplaire |
| `performance.id` | la valeur de la performance `id` de l'article lui-même (§4.5) : un nombre, un texte ou `null` ; sans agrégation. `null` lorsqu'elle est lue depuis un enfant par `parent.` (un enfant ne voit jamais les performances de son parent, §4.5). `id` DOIT être une performance de la définition effective de l'article ; `performance` seul, ou avec plus de segments, est une erreur de validation |
| `measure.id` | la valeur de la mesure `id` de l'article (§4.4) : sa valeur propre plus les totaux de ses exemplaires ; `null` lorsque cette valeur est `null`, et lorsqu'elle est lue depuis un enfant par `parent.` (un enfant ne voit jamais ce qui additionne ses exemplaires, §6). `id` DOIT être une mesure de la définition effective de l'article ; `measure` seul, ou avec plus de segments, est une erreur de validation |
| `item.product`, `item.total` | seulement dans l'expression `e` d'un agrégat sur `items` (§8.6, §9.9), où elle est lue dans la portée de chaque article : `item.product` est l'identifiant du produit de l'article (un texte), `item.total` son `total` (§9.3 : un nombre, contribution écologique exclue, ou `null` quand il est indisponible ou sur demande). Ailleurs, une erreur de validation ; tout autre membre est une erreur de validation |
| `parent.name` | `name` résolu dans la portée du parent ; `null` sans parent, ou lorsque le parent n'a pas ce nom, ou lorsque `name` est une propriété de l'étape `order` du parent et que l'étape du calcul est `quote` (§5.6) |
| `market` | le marché du calcul (§3.1) : un code de pays sous forme de texte, ou `null` ; le même dans tous les articles du calcul ; `market` n'a pas de membre |
| `row.col` | colonne `col` de la rangée courante (seulement dans `valuesFrom`) |

Les chemins plus longs enchaînent ces règles (`parent.operation.torque`).

Validation des noms entre niveaux : `c.name` DOIT se résoudre dans au moins un produit accepté par `c` (ainsi `c.measure.id` lit la mesure du premier exemplaire, et `c.performance.id` la performance du premier exemplaire), et vaut `null` pour un exemplaire dont le produit n'a pas ce nom. `parent.name` n'est pas vérifié à la validation, parce qu'un même produit peut être placé dans plusieurs parents ou vendu seul.

### 8.5 Aides de typage

`is_null(x)`, `is_number(x)`, `is_text(x)` → booléen. `if_null(x, y)` → `x` sauf s'il vaut `null`, alors `y` (seul l'opérande nécessaire est évalué).
`number(x)` : un nombre → lui-même ; un texte qui est une chaîne décimale → ce nombre ; sinon `null`.
`text(x)` : un nombre → son texte canonique ; un booléen → `'true'` ou `'false'` ; un texte → lui-même ; `null` → `null`.
`format(x, d)` : le nombre `x` arrondi à la moitié supérieure à `d` décimales (entier de 0 à 12), écrit avec exactement `d` décimales et sans signe quand le résultat est zéro (`format(-0.001, 2)` vaut `'0.00'`) ; sinon `null`.

### 8.6 Fonctions

Sauf indication contraire, une fonction renvoie `null` lorsqu'un argument a un mauvais type ou vaut `null`.

| Fonction | Résultat |
|---|---|
| `min(a, b, …)`, `max(a, b, …)` | le plus petit, le plus grand d'un ou plusieurs nombres |
| `abs(x)` | valeur absolue |
| `round(x, step, mode)` | `x` arrondi à un multiple de `step` (> 0). `mode` : `'half-up'` le plus proche, égalité vers l'éloignement de zéro ; `'half-even'` le plus proche, égalité vers le multiple pair ; `'up'` vers +∞ ; `'down'` vers −∞. `step` vaut `1` par défaut, `mode` vaut `'half-up'` |
| `floor(x)`, `ceil(x)` | `round(x, 1, 'down')`, `round(x, 1, 'up')` |
| `len(t)` | nombre de points de code Unicode du texte `t` |
| `concat(a, b, …)` | textes mis bout à bout ; un argument numérique est remplacé par son texte canonique ; tout autre argument (un booléen, `null`) donne `null` |
| `contains(t, s)`, `starts_with(t, s)`, `ends_with(t, s)` | booléen, sensible à la casse |
| `substring(t, start, length)` | les points de code dont la position (à partir de 0) est dans `[start, start + length)` et à l'intérieur du texte ; `length` facultatif (jusqu'à la fin) ; `start` et `length` sont des entiers, sinon `null` ; un `start` négatif coupe la fenêtre au début du texte (`substring('ab', -1, 3)` vaut `'ab'`) |
| `upper(t)`, `lower(t)` | correspondance simple de casse Unicode |
| `replace(t, s, r)` | chaque occurrence de `s` remplacée par `r` ; `null` lorsque `s` est le texte vide |
| `grid(table, a)`, `grid(table, a, b)`, `grid(table, a, b, c, …)` | cellule d'une table grille (§7.1), avec un argument par axe ; `null` lorsque hors limites ou vide |
| `lookup(table, key, column)` | cellule de la rangée dont la clé est égale à `key` (règle de `==`) ; `null` lorsqu'il n'y a pas de telle rangée |
| `has(table, key)` | `true` lorsqu'une telle rangée existe, sinon `false` (aussi lorsque `key` vaut `null`) |
| `count(c)`, `present(c)` | exemplaires du composant `c` (§6) ; `c` peut être l'identifiant de base d'un composant à positions |
| `sum_of(c, e)` | somme de `e` sur les exemplaires de `c` ; `0` sans exemplaire ; `null` si `e` n'est pas un nombre pour un exemplaire |
| `min_of(c, e)`, `max_of(c, e)` | plus petit, plus grand `e` ; `null` sans exemplaire, ou si `e` n'est pas un nombre pour un exemplaire |
| `count_of(c, e)` | nombre d'exemplaires pour lesquels `e` vaut `true` |
| `any_of(c, e)`, `all_of(c, e)` | `true` si `e` vaut `true` pour au moins un exemplaire, pour chacun (`all_of` vaut `true` sans exemplaire) ; sinon `false` |

`table`, `column` et `c` s'écrivent comme des noms nus (`lookup(motors, operation.ref, torque)`) ; ils ne sont pas évalués. Dans un agrégat, `c` est un composant (l'identifiant développé ou l'identifiant de base du §6) et `e` une expression calculée **dans la portée de chaque exemplaire** : ses propriétés, ses valeurs calculées et ses constantes, et `parent.x` pour remonter. Un agrégat est permis là où `c.<name>` l'est (§6), et chaque nom de `e` DOIT se résoudre dans au moins un produit accepté par `c` (§15 règle 3). Dans une ligne ou une règle d'un **panier** (§9.9), `c` est le nom `items` : les articles du panier, quel que soit leur produit ; `count(items)` et `present(items)` existent aussi, et chaque nom de `e` DOIT se résoudre dans au moins un produit du tarif. Un article dont le produit n'a pas ce nom donne `null`, qui n'est pas `true` (ainsi `count_of(items, finish == 'lacquer')` ne compte que les articles qui ont un `finish` de cette valeur).

### 8.7 Forme JSON

Une expression PEUT aussi être stockée sous forme d'arbre JSON plutôt que de chaîne (utile pour les tarifs générés) :
`{"lit": scalar}`, `{"ref": ["width"]}`, `{"op": "+", "args": [e, e]}` (aussi `-` avec un argument, `not`, `and`, `or`, les comparaisons, `in`), `{"range": [lo, hi]}`, `{"list": [e…]}`, `{"if": [c, a, b]}`, `{"match": e, "arms": [ { "when": [literal…], "then": e }… ], "else": e }`, `{"call": "name", "args": […]}` où un argument de table, de colonne ou de composant s'écrit `{"name": "motors"}`. Les deux formes ont exactement le même sens. Dans un arbre, chaque opérande est lui-même un arbre (jamais une chaîne, un nombre ou un booléen nu) ; `lit` contient un scalaire JSON ; les littéraux d'un bras de `match` sont des scalaires JSON ; `{"name": …}` n'apparaît que comme argument d'un appel. Comme une chaîne JSON nue est toujours la forme texte, un littéral texte en forme JSON s'écrit `{"lit": "abc"}`. `+`, `*`, `/`, `and`, `or`, `in` et les comparaisons prennent deux arguments, `-` un ou deux, `not` un. Un arbre JSON prend la place d'une chaîne d'expression, dans un membre qui accepte une expression (§5) ; dans `visual` les objets sont parcourus, donc un arbre n'y est pas utilisable (écrire la forme texte).

---

## 9. Prix

Le calcul d'un produit donne des **lignes de prix**. Chaque ligne a un montant dans la devise du tarif et un code remise. Les prix sont les prix catalogue du fournisseur, avant les conditions du revendeur (§13).

Tout montant d'un tarif, d'un résultat et d'une commande est **hors taxes** : la TVA et toute autre taxe sur les ventes n'y sont jamais comprises, éco-contributions (§9.7) comprises. Le programme qui facture ajoute la taxe, en choisissant le taux d'après la catégorie de taxe de chaque ligne (§9.8) ; un tarif NE DOIT PAS donner de prix toutes taxes comprises.

### 9.1 D'où viennent les lignes

- les `lines` du produit et de ses blocs : `{ "id", "label"?, "description"?, "kind"?, "scheme"?, "taxCategory"?, "when"?, "price", "discountCode"?, "visibility"?, "showZero"?, "net"? }`. `kind` vaut `base`, `fee` (défaut) ou `eco` ; une ligne de type `eco` a un `scheme` (§9.7), aucune autre n'en a. `taxCategory` est décrit au §9.8. La ligne existe lorsque `when` est absent ou vaut `true` ;
- une propriété avec `price` : une ligne lorsque la propriété est visible et que sa valeur n'est ni `null`, ni `false`, ni le nombre zéro ;
- une valeur de choix avec `price` : une ligne lorsque cette valeur est sélectionnée. Une propriété NE DOIT PAS avoir à la fois son propre `price` et des valeurs avec `price`.

Les lignes produites par des propriétés ont pour `kind` `option`, pour `id` l'identifiant de la propriété, et pour `label` le libellé de la propriété, ou `<libellé de la propriété> : <libellé de la valeur>` pour une valeur chiffrée. Une ligne de `lines` sans `label` n'a pas de `label` dans le résultat.

### 9.2 Formes de prix

`price` est une expression (le montant unitaire), ou l'une des formes suivantes :

| Forme | Montant |
|---|---|
| `{ "amount": e }` | `e` |
| `{ "rate": r, "quantity": q, "unit"?, "quantityStep"?: s, "minQuantity"?: m }` | `r × q′`, où `q′` est `q`, puis arrondi par excès à un multiple de `s` si `s` est donné (un calcul exact, pas la division du §2.2), puis relevé à `m` si `m` est donné et plus grand |
| `{ "percent": p, "of": "base" \| "previous" \| "lower" \| [line ids] }` | `p / 100 ×` la somme des montants arrondis : de toutes les lignes `base` ; ou de toutes les lignes précédant celle-ci dans l'ordre du résultat (§9.3) ; ou, avec `lower`, de toutes les lignes propres dont le niveau est strictement inférieur à celui-ci (ci-dessous) ; ou des lignes listées, qui DOIVENT venir avant celle-ci. `p / 100` est une division, arrondie comme le dit le §2.2 |
| `{ "grid": table, "at": [a, b, …] }` | `grid(table, a, b, …)` : une expression par axe de la grille |
| `{ "onRequest": true }` | aucun montant : le prix est sur demande (ci-dessous) |

Dans la forme `rate`, `rate` et `quantity` sont obligatoires ; dans la forme `percent`, `percent` et `of` ; dans la forme `grid`, `grid` et `at`. `unit` est un code d'unité (§2.5) destiné à l'affichage. Une forme de prix donnée sous forme d'objet PEUT porter `"unavailable": <libellé de message>` (§2.3) : quand son montant est `null`, le message `price-unavailable` prend ce texte (marqueurs permis), par exemple « Dimensions non réalisables » ; le code du message ne change pas. Pour une simple expression, écrire `{ "amount": e, "unavailable": … }`. Un montant PEUT être négatif (une moins-value) : il est arrondi et additionné comme les autres, `minAmount` relève un montant qui lui est inférieur et ne sert pas à interdire une moins-value. Toute forme PEUT ajouter `"minAmount": e` : le montant, avant arrondi (§9.3), est relevé à cette valeur lorsqu'il est inférieur.

La forme `onRequest` est seule dans son objet, hormis les membres `x-`. La ligne qu'elle donne n'a pas de montant : elle est omise et l'article reçoit le message `price-on-request`, de gravité `request` (§9.3). Une forme `percent` qui se réfère à une ligne sur demande est indisponible.

Dans la forme `percent` : `of` PEUT lister des identifiants de propriété (les identifiants de leurs lignes) ; `base`, `previous` et les identifiants listés voient toutes les lignes, lignes du revendeur comprises mais lignes `eco` exclues (ci-dessous), une ligne omise pour un montant nul ou qui n'a pas été produite comptant pour zéro ; « avant » signifie avant dans l'ordre du résultat (§9.3) ; lorsqu'une ligne à laquelle elle se réfère est indisponible (§9.3), le montant est `null`. Une forme `rate` dont `quantityStep` n'est pas supérieur à 0, ou toute forme avec un opérande `null`, donne un montant indisponible. **Niveaux.** Une forme de prix donnée sous forme d'objet PEUT porter `"level"`, un entier de 0 à 9 (0 par défaut) : le niveau de la ligne qu'elle produit. Pour donner un niveau à une simple expression, écrire `{ "amount": e, "level": n }`. `"of": "lower"` est la somme des montants arrondis de toutes les lignes propres de l'article dont le niveau est strictement inférieur à celui de cette ligne, lignes du revendeur comprises ; une ligne omise pour un montant nul compte pour zéro, et une ligne indisponible rend le montant indisponible, comme pour les autres valeurs de `of`. Une forme `percent` avec `of: "lower"` DOIT avoir un niveau d'au moins 1. Les lignes sont calculées par niveau croissant (§9.3). `base`, `previous` et les identifiants listés gardent leur sens, mais une ligne à laquelle ils se réfèrent doit être connue quand cette ligne est calculée : lorsqu'elle a un niveau plus haut, le montant est indisponible, et une ligne listée NE DOIT PAS avoir un niveau plus haut que cette ligne (erreur de validation).

Une ligne de type `base` NE DOIT PAS utiliser `of: "base"`. Une ligne qui utilise `of: "previous"` en première position dans l'ordre du résultat est valide : la somme est vide et le montant vaut zéro.

Une ligne `eco` (§9.7) ne fait **jamais partie d'une base de pourcentage** : `previous` et `lower` ne comptent pas les lignes `eco`, et une liste `of` NE DOIT PAS en nommer une (§15 règle 2). Une ligne `eco` peut elle-même être un pourcentage des autres lignes.

### 9.3 Ordre du résultat et arrondi

Les lignes propres d'un article sont produites dans cet ordre :

1. les `lines` de type `base`, dans l'ordre effectif ;
2. les lignes de propriétés, dans l'ordre effectif des propriétés ;
3. les `lines` de type `fee`, dans l'ordre effectif ;
4. les `lines` de type `eco`, dans l'ordre effectif (§9.7).

Les lignes sont calculées par niveau croissant (§9.2), et dans l'ordre ci-dessus à l'intérieur d'un niveau ; le niveau ne change pas l'ordre des lignes dans le résultat.

Chaque montant est arrondi avec la règle `rounding` du tarif **avant** que toute somme ou tout pourcentage l'utilise. Ensuite :

- un montant égal à zéro : la ligne est omise, sauf si `showZero` vaut `true` ;
- un montant `null` ou qui n'est pas un nombre : la ligne est omise et l'article reçoit le message `price-unavailable` (erreur) qui nomme la ligne ;
- un prix `{ "onRequest": true }` : la ligne est omise et l'article reçoit le message `price-on-request` (gravité `request`) qui nomme la ligne. Un lecteur affiche « prix sur demande », pas « prix indisponible ».

Les lignes des exemplaires de composants restent dans le résultat de leur exemplaire (§12) ; elles ne sont pas recopiées dans le parent.

`unitTotal` d'un article est la somme de ses lignes propres **autres que les lignes `eco`** (lignes client et lignes du revendeur ensemble : c'est le total catalogue du fournisseur) plus, pour chaque exemplaire de composant, le `total` de cet exemplaire. La contribution écologique n'y figure pas (§9.7). `total` est `unitTotal × quantity`, arrondi avec la règle d'arrondi du tarif. Lorsqu'une ligne autre qu'une ligne `eco` de l'article ou de ses exemplaires est indisponible ou sur demande, `unitTotal` et `total` valent `null` ; le statut est alors au mieux `on-request` (§11.2) : on ne commande pas à un prix inconnu. Une ligne `eco` indisponible ou sur demande donne son message comme toute autre ligne, et empêche donc de commander l'article, mais ne rend pas `unitTotal` `null`.

### 9.4 Codes remise

Le code remise d'une ligne est le premier défini parmi : la ligne ou la valeur, la propriété, le produit effectif (§4.1), `tariff.defaultDiscountCode`. Il DOIT faire partie de `discountCodes`. Chaque ligne de `lines`, et chaque propriété ou valeur avec un `price`, DOIT finir par avoir un code, quelle que soit sa condition : un tarif dans lequel l'une d'elles pourrait n'avoir aucun code est invalide. Le `discountCode` d'un bloc ne joue que dans le code du produit effectif (§4.1) ; ce n'est pas le code des lignes écrites dans ce bloc.

### 9.5 Visibilité

`"visibility": "customer"` (défaut) ou `"dealer"`. Une ligne du revendeur est une charge pour le revendeur qui n'est pas montrée comme telle au client final (palette renforcée). Les lecteurs DOIVENT garder les deux séparés dans les résultats. Les lignes de `lines` prennent `visibility` ; les lignes produites par une propriété prennent son `lineVisibility`.

### 9.6 Lignes nettes

Un montant **net** est un montant que les remises du revendeur ne touchent pas (§13). `"net": true` PEUT être posé sur une ligne de `lines`, sur une propriété (pour les lignes qu'elle produit) ou sur une valeur de choix (elle l'emporte sur la propriété). Dans le résultat, une ligne nette porte `"net": true` ; le membre est absent sinon. Une ligne de type `eco` est nette dans tous les cas (§9.7) ; son résultat ne porte pas le membre.

### 9.7 Contribution écologique

Une **contribution écologique** est une charge versée à un éco-organisme, une organisation qui collecte et recycle un type de produit en fin de vie. Elle est facturée à part du prix du produit, et son taux dépend de l'éco-organisme, non de la remise commerciale du produit.

Une ligne de type `eco` DOIT porter un `scheme` : le code de l'éco-organisme, en majuscules, chiffres et traits d'union, au plus 64 caractères (`FR-REP-PMCB`, `FR-DEEE`, `FR-DEA`). Les codes sont libres ; un fournisseur ou un profil peut en publier une liste. Une ligne d'un autre type NE DOIT PAS porter de `scheme`. Une ligne `eco` PEUT porter une `taxCategory` (§9.8). Son montant s'écrit avec les formes de prix du §9.2 : il vient donc des sélections (`when`, une table par valeur), des dimensions et des mesures (`measure.weight`, §4.4) ; rien n'est lu hors du tarif.

Une ligne `eco` diffère des autres lignes sur quatre points :

- elle n'est **pas incluse** dans `unitTotal` ni dans `total` (§9.3), ni dans les totaux d'achat et de vente des conditions du revendeur (§13) ;
- elle est **toujours nette** : ni les remises du revendeur ni son coefficient ne s'y appliquent, elle est répercutée à l'acheteur au même montant (§9.6, §13) ;
- elle ne fait **jamais partie d'une base de pourcentage** (§9.2) ;
- ses montants sont rapportés **par éco-organisme** dans le membre `eco` du résultat.

`eco` liste une entrée par éco-organisme, dans l'ordre de première apparition : d'abord ceux des lignes `eco` propres dans l'ordre du résultat (§9.3), puis ceux que seuls les exemplaires possèdent, dans l'ordre des exemplaires. Une entrée est `{ "scheme", "taxCategory"?, "unitAmount", "total" }` :

- `unitAmount` est la somme des montants arrondis des lignes `eco` propres de l'éco-organisme, plus le `total` du même éco-organisme de chaque exemplaire de composant ;
- `total` est `unitAmount × quantity`, arrondi avec la règle d'arrondi du tarif (le `unitAmount` est celui de l'entrée, déjà arrondi ligne par ligne : `0.33 × 3` donne `0.99` quelle qu'ait été la ligne avant son arrondi) ;
- `taxCategory` est celle de la première ligne `eco` propre de l'éco-organisme qui en a une, sinon celle de la première entrée d'exemplaire qui en a une. Un éco-organisme a une seule catégorie de taxe dans un tarif (§15 règle 11).

Un éco-organisme a une entrée lorsque l'une de ses lignes figure dans `lines` ou est indisponible : un éco-organisme dont toutes les lignes sont omises parce que leur montant est nul n'en a pas. Lorsqu'une ligne `eco` d'un éco-organisme est indisponible ou sur demande, ou qu'une entrée d'un exemplaire a des montants `null`, `unitAmount` et `total` de cet éco-organisme valent `null`. `eco` est absent lorsqu'il n'y a aucune entrée. Les lignes `eco` propres figurent toujours dans `lines`, avec `kind` `eco` et leur `scheme`.

### 9.8 Catégorie de taxe

`taxCategory` est un code court facultatif sur une ligne de `lines`, sur une propriété (pour les lignes qu'elle produit) ou sur une valeur de choix (elle l'emporte sur la propriété) : lettres minuscules, chiffres et traits d'union, la première étant une lettre, au plus 32 caractères. `standard`, `reduced` et `exempt` sont RECOMMANDÉS. La ligne du résultat porte le même membre. Il ne change aucun montant ni aucun total : le programme qui applique la TVA, ou une autre taxe, choisit le taux à partir de la catégorie ; le tarif n'énonce aucun taux.

### 9.9 Le panier : lignes et règles sur plusieurs articles

Certains frais n'appartiennent pas à un article : des frais de mise en route dus **une fois par commande**, quelles que soient les quantités ; des frais qui baissent avec le nombre de pièces laquées de la commande ; un port gratuit au-dessus d'un montant ; une remise au-dessus d'une surface cumulée ; des frais de traitement pour une commande faite uniquement de pièces détachées. Ils dépendent de **tous les articles** d'un devis ou d'une commande, donc aucun produit ne peut les porter.

Un **panier** est la liste des articles d'un devis, ou d'une commande (partie 2), calculés ensemble. Le calculer revient à calculer chaque article (§11) exactement comme il le serait seul, puis les **lignes de panier** et les **règles de panier** du tarif, qui lisent les articles. La règle s'applique aussi bien à un devis qu'à une commande : un devis est un panier d'articles à l'étape `quote`, une commande un panier d'articles à l'étape `order` (la partie 2 §4 vérifie le panier d'une commande).

**Où elles se définissent.** Le document racine du tarif a deux tableaux facultatifs, `basketLines` et `basketRules` (ils ne s'écrivent pas dans un fichier inclus, §1.2).

```json
"basketLines": [
  { "id": "lacquer_fee", "label": "Mise en route du laquage (une fois par commande)", "net": true,
    "price": { "grid": "lacquer_fee", "at": ["sum_of(items, if finish == 'lacquer' then quantity else 0)"] } },
  { "id": "off_list_fee", "label": "Couleur hors de la liste préférée",
    "when": "any_of(items, palette == 'special')", "price": "150.00" },
  { "id": "spare_parts_fee", "label": "Commande de pièces détachées",
    "when": "count(items) > 0 and all_of(items, item.product == 'spare')", "price": "160.00" },
  { "id": "carriage", "label": "Port (gratuit à partir de 1500.00)",
    "when": "count(items) > 0 and sum_of(items, item.total) < 1500", "price": "45.00" },
  { "id": "volume_discount", "label": "Remise de volume (60 m² ou plus)",
    "when": "sum_of(items, measure.area * quantity) >= 60", "price": "- sum_of(items, item.total) * 3 / 100" }
],
"basketRules": [
  { "id": "minimum", "effect": "forbid", "on": "carriage",
    "when": "count(items) > 0 and sum_of(items, item.total) < 50", "message": "Le montant minimal de commande est de 50.00." }
],
"tables": { "lacquer_fee": { "type": "grid", "axes": [ { "id": "pieces", "values": [0, 1, 2, 3], "lookup": "floor" } ],
                              "values": ["0.00", "220.00", "110.00", "0.00"] } }
```

**Une ligne de panier** a les membres d'une ligne de `lines` (§9.1) : `id`, `label`, `description`, `when`, `price`, `discountCode`, `visibility`, `showZero`, `net`, `taxCategory` ; son `kind` est `fee` (il PEUT être omis), et elle n'a ni `scheme` ni `markets`. Son `price` est n'importe quelle forme de prix du §9.2 : une expression, `amount`, `rate`, `percent`, `grid`, `onRequest`, `minAmount`, `level`, `unavailable`. Le montant est celui du panier : il n'est **jamais multiplié par une quantité** (des frais « une fois par commande » s'écrivent comme les frais). Son code remise est son propre `discountCode`, sinon `tariff.defaultDiscountCode`, et l'un des deux DOIT exister (règle 8). `"net": true`, `visibility`, `taxCategory` et `showZero` ont le sens qu'ils ont pour une ligne. Une forme `percent` prend sa base parmi les lignes de panier : `of` vaut `previous`, `lower` (avec un `level`, §9.2) ou une liste d'identifiants de lignes de panier qui précèdent la ligne et n'ont pas un niveau supérieur ; `base` n'est pas permis, puisqu'un panier n'a pas de lignes de base. Les montants sont arrondis avec la règle du tarif avant tout emploi (§9.3), les lignes sont calculées par niveau croissant et gardées dans l'ordre du tableau. Un montant nul n'est pas une ligne, un montant `null` donne `price-unavailable`, un prix `onRequest` donne `price-on-request` (§9.3).

**Une règle de panier** est `{ "id", "effect", "message", "when", "on"?, "showOnQuote"? }`, comme une règle du §10 avec une condition `when` (une `combination` n'est pas permise) ; `on`, quand il est donné, nomme une ligne de panier. Une règle dont le `when` vaut `true` donne un message `rule`, comme au §10.

**Ce que lisent les expressions.** Il n'y a dans un panier ni propriété, ni valeur calculée, ni constante, ni `quantity`. Une expression d'une ligne ou d'une règle de panier lit :

- `market`, le marché du panier (ci-dessous) ;
- les **articles**, par `count(items)`, `present(items)` et les agrégats `sum_of`, `min_of`, `max_of`, `count_of`, `any_of`, `all_of` (§8.6), dont le premier argument est le nom `items`. Le second argument est lu **dans la portée de chaque article** : ses propriétés, ses valeurs calculées et ses constantes, `quantity`, `market`, `measure.<id>`, `performance.<id>`, `c.<name>` et les autres lectures du §8.4, plus `item.product` et `item.total` (§8.4). Un article dont le produit n'a pas un nom lit `null` pour lui ;
- les tables (`grid`, `lookup`, `has`) et les autres fonctions des §8.5 et §8.6.

`items.<name>` n'est pas un chemin (erreur de validation) : les articles ne se lisent que par les agrégats. Les paliers de frais qui baissent avec un nombre sont une grille à axe `floor`, dont la première valeur (0 ici) donne la cellule de « aucune » : `grid(lacquer_fee, n)` avec l'axe `[0, 1, 2, 3]` vaut `0.00`, `220.00`, `110.00`, puis `0.00` à partir de 3 pièces. Pour compter des **pièces**, écrire `sum_of(items, if e then quantity else 0)` ; pour compter des **articles** (lignes du devis), écrire `count_of(items, e)`.

**Entrée.** Un panier se calcule à partir de `{ "items": [ input, … ], "market"?, "language"? }`. Chaque élément de `items` est une entrée du §11.1 (`product`, `stage`, `values`, `components`, `quantity`, …), et une entrée est calculée telle quelle : un article qui ne nomme pas de `market` a le marché par défaut du tarif, pas le marché du panier. `market` (un code de pays ou `null`, §2.7) est le marché des lignes et des règles du panier, par défaut le `defaultMarket` du tarif, sinon aucun ; `language` (§2.7) est la langue des textes du panier et, pour un article qui n'en nomme aucune, de ses textes (elle ne change aucun montant). `items` PEUT être vide. Un article qui ne peut pas être calculé (§11.1) donne une erreur pour tout le panier et aucun résultat.

**Résultat.**

```json
{ "oqf": "0.4", "tariff": { "id": "acme_windows", "version": "2026.1" }, "market": "FR", "status": "ok",
  "items": [ { "product": "window", "…": "le résultat complet du §12 de chaque article, dans l'ordre de l'entrée" } ],
  "messages": [ { "code": "rule", "rule": "minimum", "severity": "error", "on": "carriage", "text": "…" } ],
  "lines": [ { "id": "carriage", "kind": "fee", "label": "…", "amount": "45.00", "discountCode": "std", "visibility": "customer" } ],
  "itemsTotal": "300.00", "total": "345.00" }
```

- `items` : le résultat de chaque article, égal à ce que donne `evaluate` pour cette entrée.
- `messages` : les messages du panier seulement (règles, `price-unavailable`, `price-on-request`), dans cet ordre ; ceux des articles sont dans leurs propres résultats.
- `lines` : les lignes du panier, comme les lignes d'un article (§12), sans `scheme`.
- `itemsTotal` : la somme des `total` des articles (la contribution écologique est hors de cette somme, §9.7) ; `null` quand l'un d'eux est `null`. `total` : `itemsTotal` plus les montants de `lines`, arrondis avec la règle du tarif ; `null` quand `itemsTotal` est `null` ou qu'une ligne du panier est indisponible ou sur demande. Pour un panier vide, les deux valent zéro.
- `status` : `blocked` quand un message du panier, ou le statut d'un article, est une erreur ; sinon `on-request` quand l'un d'eux est `request` ; sinon `ok` (§11.2).
- `market` : le marché du panier, présent seulement quand il y en a un.

Les montants du panier sont des **montants catalogue**, avant les conditions du revendeur (§13). Un seuil sur un montant après les remises du revendeur est hors de la version 0.4 (§16).

---

## 10. Règles et messages

`rules` est un tableau de `{ "id", "effect", "message", "when" ou "combination", "on"?, "showOnQuote"? }`. Une règle a soit une condition `when`, soit une `combination` (§10.1), jamais les deux.

| Effet | Gravité | Sens |
|---|---|---|
| `forbid` | `error` | la configuration ne peut pas être commandée |
| `warn` | `warning` | commandable ; l'utilisateur doit voir le message |
| `info` | `info` | information, rappel |
| `request` | `request` | la configuration est peut-être possible : il faut consulter le fournisseur |

Lorsque `when` vaut `true`, ou lorsque la `combination` donne son message (§10.1), l'article reçoit un message portant l'identifiant de la règle. `message` est un libellé de message (§2.3). `on` nomme la propriété, le composant ou la ligne que concerne le message. `showOnQuote: true` demande que le message soit imprimé sur le document client.

### 10.1 Combinaisons

Les options qui s'excluent sont courantes : ce moteur ne va pas dans ce coffre, ce coloris ne se fait pas avec cette lame. Une `combination` le dit sous forme de table, sans expression :

```json
{ "id": "motor_box", "effect": "forbid", "on": "operation",
  "combination": { "of": ["operation", "box_size"],
                   "forbidden": [ ["solar", "small"], ["strap", null] ] },
  "message": "Ce moteur ne se monte pas dans ce coffre." }
```

- `of` nomme deux propriétés distinctes ou plus de la définition effective (pas des valeurs calculées), de n'importe quel type.
- Un seul de `forbidden` et `allowed` est présent. Chacun est un tableau de **n-uplets** ; un n-uplet a un scalaire JSON par propriété de `of`, dans le même ordre, qui vaut `null` ou a le type de sa propriété (un texte pour un choix ou une propriété texte, un nombre, un booléen). Dans un n-uplet, `null` veut dire **n'importe quelle valeur**.
- Un n-uplet **correspond** quand, pour chaque position qui n'est pas `null`, la valeur courante de la propriété est égale au scalaire (règle de `==`, §8.3).
- La règle donne son message quand chaque propriété de `of` a une valeur (aucune n'est `null` : une propriété non renseignée ou non visible laisse la règle muette ; un booléen a toujours une valeur, donc `false` est une valeur) et que :
  - avec `forbidden` : un n-uplet correspond ;
  - avec `allowed` : aucun n-uplet ne correspond.
- Un `allowed` vide donne le message dès que chaque propriété a une valeur ; un `forbidden` vide ne le donne jamais ; un n-uplet fait seulement de `null` correspond à toutes les valeurs.

Une combinaison ne retire jamais une valeur des valeurs permises d'une propriété : c'est le rôle de `allowedWhen` (§5.1). Un lecteur PEUT se servir des combinaisons pour montrer, avant que l'utilisateur choisisse, quelles valeurs seraient refusées.

### 10.2 Messages intégrés

Les lecteurs produisent aussi ces **messages intégrés** :

| Code | Gravité | `on` | Quand |
|---|---|---|---|
| `required` | error | la propriété | une propriété visible est obligatoire et sa valeur est `null` (propriétés de l'étape `order` : seulement à l'étape `order`) |
| `out-of-range` | error | la propriété | une propriété numérique a une valeur inférieure à `min`, supérieure à `max`, non entière alors que `integer` est vrai, ou telle que `value − min` (ou `value` lorsqu'il n'y a pas de `min`) n'est pas un multiple de `step` ; ou un texte plus long que `maxLength` |
| `binding-rejected` | error | la propriété de l'enfant | une liaison verrouillée donne une valeur que l'enfant ne peut pas prendre (§6) |
| `component-count` | error | le composant | moins d'exemplaires que `min`, ou plus que `max` |
| `price-unavailable` | error | la ligne (son identifiant) | le montant d'une ligne est `null` (§9.3) |
| `price-on-request` | request | la ligne (son identifiant) | une ligne a le prix `{ "onRequest": true }` (§9.3) |
| `not-sold-in-market` | error | la propriété, la ligne ou le composant (aucun pour un produit) ; pour un composant, une seule fois, avec `instances` (§3.1) | un article est restreint dans le marché du calcul avec le mode `block` (ou `hide`, pour un produit), §3.1 |
| `market-warning` | warning | la propriété, la ligne ou le composant (aucun pour un produit) ; pour un composant, une seule fois, avec `instances` (§3.1) | un article est restreint dans le marché du calcul avec le mode `warn`, §3.1 |
| `restricted` | error (`hide`, `block`) ou warning (`warn`) | la propriété (aucun pour un produit) | une restriction des conditions du revendeur atteint le produit, ou la saisie force une option ou une valeur restreinte, ou une valeur restreinte avec `warn` est choisie (§13.3) ; il porte `restriction`, `mode`, `by` et `reason` |
| `unstable` | error | aucun | le calcul ne s'est pas stabilisé (§11.2) |

---

## 11. Calcul

Le calcul est une **fonction pure** : le même tarif et la même entrée donnent toujours le même résultat. Un lecteur conserve les saisies explicites de l'utilisateur et recalcule ; il ne les réécrit jamais.

### 11.1 Entrée

```json
{ "product": "bioclim_px", "stage": "quote", "language": "fr", "market": "FR", "quantity": 1,
  "values": { "width": 4500, "lighting": "led" },
  "components": { "left_screen": [ { "product": "screen_zip", "values": { "fabric": "s5_grey" } } ] } }
```

`stage` vaut `quote` par défaut, `quantity` vaut `1` (un nombre supérieur à 0 : un nombre JSON ou une chaîne décimale), `language` (une balise de locale, §2.7) vaut la langue par défaut du tarif ; c'est la langue des textes du résultat (§2.3, §2.8). `market` (un code de pays, §2.7, ou `null`) vaut le `defaultMarket` du tarif, à défaut aucun (§3.1) ; la langue et le marché sont indépendants. Un lecteur PEUT recevoir des catalogues de traduction en plus de l'entrée (§2.8) ; ils ne font pas partie de l'entrée et ne changent aucun résultat sauf ses textes. `values` ne contient que ce que l'utilisateur a explicitement choisi ou saisi ; la saisie d'une propriété `number` est un nombre JSON ou une chaîne décimale. Un exemplaire dans `components` a `product` (à défaut : le premier de `accepts`), `values`, `components`, `quantity`.

Une entrée dont le produit est inconnu, dont `stage` n'est ni `quote` ni `order`, dont `language` n'est pas une balise de locale ou dont `market` n'est ni `null` ni un code de pays (§2.7), ou dont `quantity` (ou celle d'un exemplaire) n'est pas supérieure à 0 n'est pas calculée : un lecteur DOIT signaler une erreur et NE DOIT PAS rendre de résultat.

Dans `values`, `null` pour une propriété `choice`, `number` ou `text` est une saisie : l'utilisateur a choisi de ne rien mettre, exprès (§11.3). Pour une propriété `boolean`, `null` n'a pas ce sens, puisque `false` existe : il a un mauvais type JSON.

Les saisies qui nomment une propriété inconnue, ou qui ont un mauvais type JSON, sont ignorées et listées dans `ignored` du résultat. Un exemplaire dont le produit n'est pas accepté par son composant est ignoré et listé sous la forme `components.<id>[<index>]`. Une saisie pour une propriété qui n'est pas visible est conservée en silence : elle n'est ni ignorée ni rejetée. Un exemplaire est calculé à l'étape de son parent. Les articles d'un devis ou d'une commande sont calculés ensemble comme un panier (§9.9), dont l'entrée liste des entrées de cette section.

### 11.2 Étapes

Pour un article (produit, entrée, portée parente facultative) :

1. **Définition.** Construire la définition effective (§4.1).
2. **Départ.** La valeur courante de chaque propriété est sa valeur verrouillée par liaison s'il y en a une, sinon sa saisie explicite s'il y en a une, sinon `null` (un booléen sans saisie : `false`).
3. **Passes.** Répéter : pour chaque propriété, dans l'ordre effectif, calculer son état (§11.3) et enregistrer sa valeur comme valeur courante. S'arrêter après une passe dans laquelle aucune propriété n'a changé de valeur, de visibilité ni de liste de valeurs permises (la première passe compte toujours comme un changement, donc au moins deux passes ont lieu). Si 16 passes ne suffisent pas à stabiliser, s'arrêter et ajouter le message `unstable`.
4. **Composants, mesures, performances et certifications.** Pour chaque composant, dans l'ordre effectif, déterminer ses exemplaires (§6) et calculer chacun comme un article dont la portée parente est cet article, en appliquant `bind`. Les exemplaires sont calculés dans l'ordre effectif des composants, puis dans l'ordre des exemplaires de chacun (pour un composant placé par l'utilisateur, l'ordre de l'entrée) ; aucun ne dépend d'un autre. Calculer ensuite les mesures de l'article (§4.4) : ses mesures propres dans l'ordre effectif, puis celles que seuls ses exemplaires possèdent, dans l'ordre de première apparition. Calculer ensuite ses performances (§4.5), dans l'ordre effectif, et ses certifications (§4.6) : celles de la définition effective dont le `when` est absent ou `true`, dans l'ordre effectif.
5. **Messages.** Dans cet ordre : `unstable` ; messages intégrés des propriétés dans l'ordre effectif (pour une propriété : `binding-rejected`, `required`, `out-of-range`) ; messages `component-count` ; les règles dans l'ordre effectif. Les messages `price-unavailable` viennent après : ils sont ajoutés pendant l'étape 6.
6. **Lignes** (§9), puis `unitTotal` et `total`, puis les entrées de `eco` (§9.7).
7. **Compléments.** `orderCode` et `visual` (§12, §12.1).
8. **Statut.** `blocked` lorsque l'article ou l'un de ses exemplaires en dessous a un message de gravité `error` ; sinon `on-request` lorsque l'article ou l'un de ses exemplaires en dessous a un message de gravité `request` ; sinon `ok`.

Pendant les passes, `count(c)` vaut : pour un composant placé par l'utilisateur, le nombre d'exemplaires de l'entrée, au plus `max` ; pour un composant avec `presentWhen`, `1` lorsque le composant est visible et que `presentWhen` vaut `true` avec les valeurs courantes, sinon `0`.

Pendant une passe, les expressions lisent les valeurs **courantes** : les valeurs déjà calculées dans cette passe pour les propriétés placées avant, les valeurs de la passe précédente (ou du départ) pour les propriétés placées après. Les tarifs DEVRAIENT déclarer les propriétés de sorte que chacune ne lise que des propriétés placées avant elle ; deux passes suffisent alors toujours.

### 11.3 État d'une propriété

1. Elle est **visible** lorsque `visibleWhen` vaut `true`. Une propriété qui n'est pas visible a la valeur `null`, l'origine `hidden`, une liste `allowed` vide pour un choix, et ne produit ni message ni ligne.
2. Sinon, selon le type :

**choice** : les valeurs **permises** sont celles dont `allowedWhen` vaut `true`, dans l'ordre de déclaration. La valeur d'un choix est un texte (§5.1).
   - une liaison verrouillée (§6) : `null` donne la valeur `null`, l'origine `bound` et aucun message ; un texte qui est une valeur permise donne cette valeur (origine `bound`) ; tout le reste (un nombre, un booléen, un texte qui n'est pas une valeur permise) donne `null`, origine `none` et `binding-rejected` ;
   - sinon la saisie explicite, si c'est une valeur permise (origine `input`), ou `null` (valeur `null`, origine `input` : les défauts ne s'appliquent pas, ni une liaison non verrouillée) ;
   - sinon le défaut (§5.5) (origine `default`) ; une liaison non verrouillée compte comme la première candidate de défaut ;
   - sinon `null` (origine `none`).

**number**, **text** : une liaison verrouillée (§6) : `null` donne `null` et l'origine `bound`, sans message ; une valeur du bon type donne cette valeur (origine `bound`), avec `binding-rejected` lorsqu'elle est hors des bornes ; une valeur d'un mauvais type donne `null`, origine `none` et `binding-rejected`. Sinon la saisie explicite (origine `input` ; une saisie `null` donne la valeur `null`, et ni le défaut ni une liaison non verrouillée ne s'appliquent), sinon le défaut (origine `default`), sinon `null` (origine `none`). Une valeur explicite hors des bornes est conservée telle que saisie et donne `out-of-range` ; un lecteur ne la ramène jamais aux bornes en silence.

**boolean** : de même, en terminant par `false` (origine `none`) au lieu de `null` ; une liaison verrouillée qui donne `null` ou une valeur d'un mauvais type donne `false`.

Une saisie explicite `null` sur une propriété à liaison verrouillée est signalée dans `rejected`, comme toute saisie sur elle. `required` s'applique à la valeur `null`, quelle que soit son origine.

Une candidate de défaut dont la valeur est `null` ou a un mauvais type pour la propriété ne s'applique pas : pour un choix, un nombre, un booléen ou `null` ne désigne aucune valeur, donc une telle candidate ne s'applique pas ; utiliser `text()` pour transformer un nombre en identifiant de valeur.

Lorsqu'une saisie explicite n'est pas utilisée (valeur de choix non permise), le résultat la signale dans `rejected` pour que le lecteur puisse le dire à l'utilisateur ; la saisie elle-même reste en mémoire dans le lecteur et s'applique de nouveau si elle redevient permise.

---

## 12. Résultat

```json
{ "oqf": "0.4",
  "tariff": { "id": "acme_outdoor", "version": "2026.2" },
  "product": "bioclim_px", "stage": "quote", "market": "FR", "quantity": 1, "status": "ok",
  "properties": [
    { "id": "width", "visible": true, "value": 4500, "origin": "input" },
    { "id": "lighting", "visible": true, "value": "led", "origin": "input", "allowed": ["none", "led"] } ],
  "components": [ { "id": "left_screen", "instances": [ { "product": "screen_zip", "…": "…" } ] } ],
  "messages": [ { "code": "rule", "rule": "max_area", "severity": "error", "on": "width", "text": "…" } ],
  "lines": [ { "id": "base", "kind": "base", "label": "…", "amount": "9140.00", "discountCode": "pergola", "visibility": "customer" } ],
  "unitTotal": "9630.00", "total": "9630.00",
  "eco": [ { "scheme": "FR-REP-PMCB", "taxCategory": "standard", "unitAmount": "5.58", "total": "5.58" } ],
  "measures": [ { "id": "weight", "unit": "KGM", "value": 310, "total": 310 } ],
  "performances": [ { "id": "wind_resistance", "value": 90, "unit": "KMH" } ],
  "certifications": [ { "id": "ce", "scheme": "CE", "reference": "EN 14351-1" } ],
  "steps": [ { "id": "dimensions", "complete": true } ],
  "orderCode": "PX-4500x3500", "visual": { "type": "pergola/bioclimatic" },
  "ignored": [], "rejected": [] }
```

- Le résultat d'un tarif seul est décrit par `result.schema.json` ; c'est ce que porte une commande (partie 2 §2). Un résultat obtenu avec des conditions du revendeur ou des accords particuliers (§13) a plus de membres et est décrit par `priced-result.schema.json`.
- `currency` : facultatif, le code ISO 4217 de la devise des montants, à la racine du résultat d'un article ou d'un panier. Un lecteur l'écrit dans le résultat d'un tarif dont `oqf` vaut `0.3` ou plus, et pas pour un tarif antérieur. Présent, il DOIT être la devise `tariff.currency` du tarif.
- `status` : `blocked`, `on-request` ou `ok` (§11.2).
- `market` : le marché du calcul (§3.1), présent seulement lorsqu'il y en a un ; c'est le marché de chaque exemplaire. `hidden` : `true` lorsque le produit est restreint dans le marché avec le mode `hide` ; absent sinon.
- `properties` : chaque propriété de la définition effective, dans l'ordre. Les nombres sont des nombres JSON lorsqu'ils ont au plus 15 chiffres significatifs, sinon des chaînes décimales. `allowed` est présent pour les choix. `restrictions` est présent lorsque des restrictions des conditions du revendeur grisent ou signalent la propriété ou certaines de ses valeurs (§13.3) ; c'est un membre d'un résultat chiffré seulement.
- `messages` : un message de règle a pour `code` `rule`, `rule` (l'identifiant de la règle), `text` (le libellé de message dans la langue demandée, marqueurs remplacés) et `showOnQuote: true` lorsque la règle le demande ; un message intégré a son code et PEUT avoir un `text` choisi par le lecteur. `severity` (`error`, `warning`, `info` ou `request`) est toujours présent. `on` est la propriété, le composant ou la ligne concernés. Un message de marché sur un composant a aussi `instances` (§3.1) : les identifiants développés de ses positions qui ont un exemplaire, ou les rangs de ses exemplaires.
- `lines` : lignes propres seulement ; `kind` vaut `base`, `option`, `fee` ou `eco` ; les montants sont des chaînes décimales avec le nombre de décimales du pas d'arrondi. Une ligne indisponible ou sur demande n'est pas listée. Une ligne nette porte `"net": true` (§9.6). Une ligne `eco` porte son `scheme` (§9.7), et une ligne porte sa `taxCategory` lorsqu'elle en a une (§9.8).
- `unitTotal` et `total` n'incluent pas les lignes `eco` (§9.3).
- `eco` : la contribution écologique par éco-organisme (§9.7), présent seulement lorsqu'il y a une entrée ; les montants sont des chaînes décimales, ou `null`.
- `measures` : `[ { "id", "unit", "value", "total" } ]` (§4.4), présent seulement lorsque l'article ou l'un de ses exemplaires définit une mesure. `value` est la mesure pour une unité, exemplaires compris, et `total` vaut `value × quantity` ; les nombres s'écrivent comme ceux de `properties` : nombres JSON lorsqu'ils ont au plus 15 chiffres significatifs, sinon chaînes décimales ; `null` lorsque la mesure est `null`.
- `steps` : `[ { "id", "complete" } ]` (§5.7), les étapes du parcours de la définition effective dans l'ordre, présent seulement lorsque l'article a au moins une étape. `complete` est un booléen. Le libellé et les groupes d'une étape ne sont pas dans le résultat. Les étapes des exemplaires sont dans leurs propres résultats.
- `performances` : `[ { "id", "value", "unit"?, "unitText"?, "standard"? } ]` (§4.5), dans l'ordre de la définition effective, présent seulement lorsque l'article en définit au moins une. `value` est un nombre, écrit comme les nombres de `properties`, ou un texte, ou `null` ; `unit`, `unitText` et `standard` sont ceux de la définition, présents lorsqu'elle les a. Le libellé et la description ne sont pas dans le résultat. Les performances des exemplaires sont dans leurs propres résultats : l'article ne liste que les siennes.
- `certifications` : `[ { "id", "scheme", "label"?, "reference"?, "level"?, "validTo"? } ]` (§4.6), les certifications de l'article qui s'appliquent (§11.2 étape 4), dans l'ordre de la définition effective, présent seulement lorsqu'il y en a une. `label` est le texte de la langue demandée (§2.3), la formulation technique d'abord. `media`, `url` et `when` ne sont pas dans le résultat. Les certifications du fournisseur et des gammes ne sont recopiées dans aucun résultat. Les certifications des exemplaires sont dans leurs propres résultats.
- `components` : chaque composant, avec ses exemplaires sous forme de résultats complets (sans `oqf` ni `tariff`). Un composant à positions apparaît une fois par position, avec son identifiant développé, et porte aussi `of` (l'identifiant écrit dans le tarif) et `position` (§6). Une entrée porte `assembly` (`integrated` ou `supplied`) lorsque le composant le déclare (§6), qu'il ait ou non des exemplaires.
- `orderCode` et `visual` ne sont présents que lorsque le produit les définit. `orderCode` : le libellé de message `orderCode` du produit, marqueurs remplacés. `visual` : l'objet `visual` effectif du produit (§12.1) dans lequel chaque chaîne est une expression remplacée par sa valeur (les objets et les tableaux sont parcourus ; les autres valeurs JSON sont conservées), sauf les membres de premier niveau `type`, `supplier` et `model`, qui sont des textes.

- `ignored` : pour l'article lui-même, les identifiants (des chaînes) des entrées de `values` de sa saisie qui ont été ignorées (§11.1), dans l'ordre de la saisie, puis les éléments `components.<id>[<index>]` de sa saisie qui ont été ignorés, dans l'ordre effectif des composants, puis dans l'ordre des éléments. Un exemplaire liste les siennes.
- `rejected` : `{ "property", "value" }` pour chaque saisie explicite qui n'a pas été utilisée : une valeur de choix qui n'est pas permise, une saisie pour une propriété dont la liaison est verrouillée (§6, §11.3), ou une saisie pour une option restreinte avec `hide` ou `block` (§13.3).

Cet objet est l'**article configuré** : c'est ce qu'un devis conserve, ce qui est signé, et ce qu'une commande envoie.

### 12.1 Descripteur visuel

`visual` est la donnée dont un programme a besoin pour dessiner le produit configuré : une image, un plan, un modèle 3D. C'est un objet qu'un produit, ou un bloc, PEUT définir ; le format fixe la manière de le calculer et quatre membres réservés, et laisse le reste aux profils.

- **Calcul.** Dans le résultat, chaque chaîne de `visual` est une expression évaluée dans la portée de l'article (§8), les objets et les tableaux sont parcourus, les autres valeurs JSON sont conservées. Comme un arbre JSON n'y est pas utilisable (§8.7), les expressions s'écrivent sous la forme texte.
- **Membres réservés**, au premier niveau de `visual`, sont des textes **littéraux**, non des expressions (`type` s'écrit donc `"pergola/bioclimatic"`, et non `"'pergola/bioclimatic'"`) :
  - `type` est le **chemin de type** du produit : des éléments en minuscules (lettres, chiffres, traits d'union) séparés par `/`, du général au spécifique, au plus 128 caractères : `pergola/bioclimatic`, `window/casement/2-leaf`. Un moteur de rendu DEVRAIT choisir son dessin d'après le plus long préfixe du chemin qu'il connaît, de sorte qu'il dessine encore une `window` lorsqu'il rencontre un `window/tilt-turn` qu'il n'a jamais vu. Un produit a un seul type : il fait partie de la définition du produit, non d'une configuration.
  - `supplier` et `model` sont des textes facultatifs d'au plus 128 caractères qui nomment le fabricant et le modèle, pour un moteur de rendu qui a des dessins propres.
  - `fidelity` est facultatif et vaut `realistic`, `similar` ou `example`. C'est ce que l'auteur garantit des données visuelles : `realistic`, le dessin construit à partir des données montre ce qui sera livré ; `similar`, il montre un produit du même genre, proche de celui qui est configuré ; `example`, il montre un exemple qui n'est pas le produit configuré. Quand il est absent, l'auteur ne déclare rien. Un validateur DOIT refuser un autre texte. Un programme qui montre une image que ce format ne décrit pas (une image qui n'est pas dessinée à partir des membres du `visual`, une photographie générique) DEVRAIT la marquer comme non contractuelle ; le format n'en précise pas la formulation.
- **Tous les autres membres sont des paramètres libres** : dimensions, couleurs, nombres, objets et listes imbriqués, nommés par l'auteur. Les profils (publiés à part) recommandent, pour chaque type, les membres usuels, leurs unités et leur sens, de sorte qu'un moteur de rendu comprenne le `visual` de tout fournisseur qui les suit.
- **Blocs.** Un bloc PEUT définir `visual`. Le `visual` de la définition effective (§4.1) se construit membre par membre au premier niveau, dans l'ordre des blocs puis du produit : un membre ultérieur remplace en entier le membre antérieur de même nom (les objets ne sont pas fusionnés).
- **Composants.** Le résultat de chaque exemplaire d'un composant porte le `visual` de son propre produit. Un parent qui veut un paramètre d'un enfant le lit avec `c.<name>` (§6).

### 12.1.1 Membres communs (recommandés)

Les membres ci-dessous sont **recommandés** pour tout profil : lorsqu'un produit a quelque chose à dire à leur sujet, il DEVRAIT utiliser ces noms, afin qu'un programme puisse lire le `visual` de n'importe quel fournisseur. Ils sont tous **facultatifs**, un profil PEUT en ajouter, et aucun n'est exigé par la présente spécification. Comme les autres membres, ce sont des expressions (un texte s'écrit entre guillemets, §8.1). Les codes de sens (§5, `semantic`) restent facultatifs eux aussi : aucun membre ici n'en a besoin.

- `environment` : ce dans quoi le produit est posé. `support`, un mot d'un petit vocabulaire ouvert (`house`, `wall`, `terrace`, `road`, `ground`, `roof`, `window-opening` ; un programme qui ne connaît pas un mot l'ignore, et un auteur PEUT en employer un autre) ; `reveals`, `{ "left", "right" }`, la largeur des tableaux en mm ; `lintel`, la hauteur du linteau en mm ; `depth`, la profondeur de l'ouverture ou du mur en mm ; `mounting`, la manière dont le produit est fixé (les mots du profil, comme `facade` ou `reveal` pour un volet roulant) ; `wallFinish`, une couleur (`{ "ral" }` ou `{ "hex" }`, avec `finish` si on le veut).
- `placement` : où un accessoire ou une option se place sur le produit auquel il appartient (un composant, §6, ou une option). `anchor` est un emplacement sur une grille de trois par trois : `top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left`, `bottom`, `bottom-right`, vu de l'extérieur ; `side` est le côté du produit, **nommé comme il l'est dans la saisie** du produit (`L1`, `W2`, `left` : aucun renommage n'est imposé).
- trois couches de dimensions, chacune `{ "width", "height", "depth"? }` en millimètres, chacune facultative : `opening`, l'ouverture telle que mesurée sur place ; `ordered`, les dimensions de la commande ; `overall`, les dimensions extérieures du produit avec tout ce qu'il porte. Un même produit peut en donner deux ou trois, et un programme ne doit pas en deviner une à partir d'une autre.
- `sides` : les côtés du produit, nommés comme ils le sont dans la saisie (par exemple `L1`, `L2`, `W1`, `W2` pour les parois d'une pergola), un objet dont les clés sont ces noms et dont les valeurs décrivent ce qui se trouve de chaque côté (une liste d'éléments, chacun avec son propre `placement`).

Un nom déjà donné par un profil du produit (`mounting` d'un volet roulant, `width` et `height`) est celui du profil : ces membres complètent les profils, ils ne les remplacent pas.

Un `visual` ne change jamais un calcul. Il est comparé en JSON dans les cas de conformité (§14), et non dans le contrôle d'une commande (partie 2 §4).

### 12.2 Changements du visuel (informatif)

Un programme qui redessine une configuration après chaque modification d'une saisie a intérêt à ne redessiner que ce qui a changé. Un lecteur DEVRAIT pouvoir donner la différence entre deux résultats d'un même produit, l'un précédent et l'autre suivant, sous la forme d'un **JSON Patch** (RFC 6902) limité aux opérations `add`, `remove` et `replace`, et aux arbres `visual`.

Le patch s'applique à l'**arbre visuel** du résultat précédent : `{ "visual"?, "components"? }`, où `visual` est le `visual` de l'article et `components` un objet qui associe chaque identifiant de composant à la liste des arbres visuels de ses exemplaires, dans l'ordre (il est absent pour un produit sans composant). Les chemins sont des pointeurs JSON (RFC 6901) :

- `/visual/...` pour l'article lui-même ;
- `/components/<id>/<index>/visual/...` pour un exemplaire, `<index>` comptant depuis 0 dans la liste des exemplaires ; et `/components/<id>/<index>/components/...` pour les exemplaires d'un exemplaire ;
- un exemplaire qui apparaît ou disparaît est une seule opération sur `/components/<id>/<index>`.

Un patch vide signifie que rien n'est à redessiner. Le patch ne change aucun résultat et ne prend part à aucun cas de conformité. Le lecteur de référence offre `diffVisual`.

### 12.3 Du dessin au tarif (informatif)

Un programme qui dessine le produit PEUT laisser l'utilisateur agir sur le dessin : tirer un côté d'une pergola, déplacer un montant, choisir une couleur sur le modèle. C'est une fonction de ce programme et la présente spécification ne l'exige pas. Ce qu'il propose est un **changement de saisie** (les mêmes membres que `values`, §11.1), et ce n'est pas dessiné comme un fait : le programme soumet la saisie modifiée au lecteur, qui la calcule comme n'importe quelle autre saisie (§11). Le résultat dit au programme ce dont il a besoin : les `messages` disent si le changement peut se faire (une règle qui l'interdit donne une `error`, §10), et les `properties` (avec `allowed`, les valeurs encore permises, pour un choix), les `lines` et les totaux donnent les nouvelles possibilités et le nouveau prix. Le format ne donne aucune fonction qui liste les valeurs permises d'une propriété numérique : le programme lit le message `out-of-range`, ou la définition. Le programme montre le nouveau `visual` du résultat, ou laisse en place la saisie précédente quand le résultat refuse le changement. Le format n'a pas de fonction distincte pour cela, et le lecteur garde la saisie qu'on lui a donnée (§11).

### 12.4 Présenter les composants (informatif)

Un article configuré est **un seul article**, et ses exemplaires en font partie. Un bloc baie (une fenêtre raccourcie de la hauteur du coffre d'un volet roulant, avec le volet intégré à son cadre) est un produit avec un composant, non deux produits : montrer le volet comme un second article, avec sa propre quantité, laisserait croire qu'il faut le fabriquer ou le commander à part. Un programme qui affiche un devis, un récapitulatif ou une commande DEVRAIT donc suivre ces règles ; le format n'en fixe pas la formulation.

1. **Sous le parent.** Montrer les exemplaires **sous** leur parent, dans le même article, à toute profondeur. Ne pas montrer un exemplaire comme un article à part, avec sa propre ligne d'article, sa quantité, sa livraison ou son ordre de fabrication.
2. **Quantité par parent.** La `quantity` d'un exemplaire (§11.1) est le nombre de cet exemplaire **pour une unité du parent** : deux stores latéraux dans une pergola, c'est un exemplaire de `quantity` 2 (ou deux exemplaires), quelle que soit la quantité de l'article. La quantité de l'article est celle du parent ; pour 3 pergolas, le programme montre 3 pergolas, chacune avec ses 2 stores, et non une ligne de 6 stores.
3. **Formulation.** Un exemplaire d'un composant à `assembly` `integrated` se lit « dont un volet roulant, intégré » (ou « y compris … intégré ») ; `supplied` se lit « avec … fourni » (ou « livré avec ») ; sans `assembly`, un simple « avec ». Le programme choisit et traduit les mots.
4. **Prix.** Le programme PEUT montrer les lignes et le `unitTotal` d'un exemplaire sous son parent, ou montrer le prix du parent seul et lister les exemplaires comme inclus ; les deux sont corrects. Dans les deux cas le montant de l'article est le `unitTotal` du parent (et son `total` est ce total unitaire multiplié par la quantité de l'article), et **ce `unitTotal` inclut déjà le `total` de chaque exemplaire** (§9.3) : un programme qui montre les prix des exemplaires NE DOIT PAS les ajouter une seconde fois au montant de l'article.

Les mesures, performances, certifications et le visuel d'un exemplaire restent dans son propre résultat (§12) ; le programme peut les montrer sous l'exemplaire ou les fusionner comme il l'entend.

---

## 13. Conditions du revendeur

Les conditions ne font **pas** partie d'un tarif. Lorsqu'un lecteur les applique, il DOIT le faire ligne par ligne :

```json
{ "oqf": "0.4", "supplier": "acme",
  "validFrom": "2026-03-01", "validTo": "2026-12-31",
  "codes": { "pergola": { "discounts": ["38.5", "5"], "coefficient": "2.2" },
             "*":       { "discounts": [],             "coefficient": "2" } } }
```

Pour une ligne de montant `a` et de code remise `k` (l'entrée `*` s'applique aux codes non listés) :

- `purchase = round(a × Π(1 − dᵢ / 100))`
- `sale = round(purchase × coefficient)`

Pour une ligne **nette** (§9.6), les remises ne s'appliquent pas : `purchase = a`, et `sale = round(purchase × coefficient)` ; le code remise sert toujours à trouver le coefficient. Une ligne **`eco`** (§9.7) est répercutée à l'acheteur exactement au même montant : ni remise ni coefficient, quel que soit son code remise, et `purchase = sale = a`.

avec la règle d'arrondi du tarif. `discounts` sont des pourcentages, chacun de 0 à 100, bornes comprises, et `coefficient` un facteur strictement supérieur à 0 ; ils s'écrivent comme des nombres ou des chaînes décimales (§2.2). Un lecteur DOIT refuser des conditions hors de ces bornes. Un code qui n'est ni listé ni couvert par `*` n'a aucune remise et un coefficient de 1, de même qu'une règle sans `coefficient`. Plusieurs documents de conditions, du fournisseur, d'un programme et du revendeur, s'appliquent en cascade comme des **couches** (§13.4). L'application des conditions ajoute `purchase` et, pour les lignes client, `sale` à chaque ligne, et `purchaseUnitTotal`, `purchaseTotal`, `saleUnitTotal`, `saleTotal` à chaque article (exemplaires compris, comme au §9.3). `purchaseUnitTotal` est la somme des `purchase` arrondis des lignes de l'article autres que les lignes `eco` (la contribution écologique est hors des totaux, §9.3), plus le `purchaseTotal` de chaque exemplaire ; `purchaseTotal = arrondi(purchaseUnitTotal × quantity)` ; `saleUnitTotal` et `saleTotal` de même. Les lignes du revendeur (§9.5) ont un prix d'achat et pas de prix de vente. Les lignes d'un **panier** (§9.9) sont traitées de la même façon, avec le code de la ligne (une ligne nette, une ligne du revendeur, une ligne `eco` comme ci-dessus) ; les articles du panier sont traités comme ci-dessus, et le panier reçoit `purchaseTotal` et `saleTotal` : la somme des `purchaseTotal` (`saleTotal`) de ses articles et des `purchase` (`sale`) de ses propres lignes, arrondie ; `null` lorsque son `total` est `null`.

Le résultat chiffré est décrit par `priced-result.schema.json`.

`supplier` DOIT être le `supplier.id` du tarif auquel les conditions sont appliquées ; un lecteur DOIT refuser les conditions dans le cas contraire. `validFrom` et `validTo` sont les dates entre lesquelles le fournisseur accorde les conditions, bornes comprises : elles servent au programme qui choisit les conditions, et le lecteur applique les conditions qu'on lui donne. Lorsque le programme donne aussi au lecteur la date de la commande chez le fournisseur (§13.2), un lecteur DOIT refuser des conditions dont `validFrom`–`validTo` ne contient pas cette date : des conditions hors de leur période ne sont jamais appliquées en silence. Le membre facultatif `whiteLabel` est la décision du fournisseur pour ce revendeur sur l'usage de son nom (partie 5 §5.2) ; seul un document de la couche `supplier` (§13.4) peut le porter, et il ne change aucun montant.

**Remises datées.** Une remise valable entre deux dates s'écrit de deux façons. Des conditions qui changent en bloc (un nouveau tarif d'achat du revendeur chaque année) portent `validFrom` et `validTo`, et le programme donne la date. Une remise pour une partie de l'année sur une partie du tarif (une promotion d'automne sur une gamme, un mois sur un coloris) est un avantage d'un accord particulier avec une `period` (§13.1) : hors de sa période il n'est pas appliqué, et la trace le dit (`out-of-period`). Les cas de conformité `discount-in-period` et `discount-out-of-period` (`conformance/0.1/valid/dealer-restrictions`) montrent la seconde façon.

Un fournisseur peut aussi accorder, sur le prix d'achat, des avantages qui dépendent d'une saison, d'un client ou d'un code : ils sont dans les accords particuliers (§13.1). Les conditions PEUVENT aussi contenir des **restrictions** : des produits, des gammes, des options et des valeurs que le revendeur ne peut pas chiffrer (§13.3).

### 13.1 Accords particuliers des fournisseurs

Les conditions du revendeur (§13) sont un jeu de remises et de coefficients par revendeur. Un fournisseur accorde aussi des **avantages** qui dépendent d'une saison, d'un client, d'un marché ou d'un code tapé sur un salon : une promotion sur une gamme, une remise sur une couleur, un prix net négocié pour un modèle, un franco pour un pays, des frais offerts pendant un mois. Un **accord** est un document qui contient de tels avantages. Comme les conditions, il est tenu hors du tarif, et ce n'est **pas** une nouvelle sorte de prix : il agit sur le **prix d'achat** seulement, dans la même passe que les conditions. Un montant de tarif n'est jamais modifié ; le prix de vente suit le prix d'achat par le coefficient (§13), donc un avantage baisse aussi le prix de vente.

```json
{ "oqf": "0.4",
  "agreement": { "id": "be-autumn-2026", "version": "1",
                 "label": { "fr": "Belgique, automne 2026" },
                 "validFrom": "2026-09-01", "validTo": "2026-12-31" },
  "supplier": "demo",
  "tariff": { "id": "demo_screens", "versions": ["2026.1"] },
  "for": { "markets": ["BE"] },
  "advantages": [
    { "id": "autumn-screens",
      "label": { "fr": "Promotion d'automne : stores" },
      "period": { "from": "2026-09-01", "to": "2026-10-31" },
      "target": { "range": "screens" },
      "effect": { "discount": [5] },
      "combine": { "mode": "best", "group": "season" } },
    { "id": "franco-be-300",
      "target": { "basketLine": "transport" },
      "when": "sum_of(items, item.total) >= 300",
      "effect": { "waive": true } } ] }
```

| Membre | Sens | Obligatoire |
|---|---|---|
| `oqf` | version de la spécification | oui |
| `agreement` | `id` (une clé, §2.1), `version` (un texte de 32 caractères au plus), `label`, et les dates `validFrom` et `validTo` entre lesquelles l'accord est en vigueur (bornes comprises) | `id`, `version` oui |
| `supplier` | le fournisseur qui l'accorde : le `supplier.id` du tarif | oui |
| `tariff` | `id` du tarif visé, et `versions` : les versions du tarif visées (absent : toutes) | `id` oui |
| `currency` | le code ISO 4217 des montants de l'accord (`netPrice`, `amountOff`, les cellules de ses tables). Présent, il DOIT être la devise `tariff.currency` du tarif, sinon l'accord est refusé. Un accord avec un montant fixe DEVRAIT le porter | non |
| `for` | à qui il s'adresse : `dealers` (identifiants de revendeurs), `groups` (noms de groupes de revendeurs, choisis par le fournisseur), `markets` (codes de pays, §3.1). Chaque membre donné DOIT être vrai, et une entrée de sa liste suffit ; un membre absent veut dire tout le monde | non |
| `activation` | comment l'accord entier est mis en service (ci-dessous) | non |
| `tables` | des tables en grille (§7.1) que lisent les prix nets, par identifiant | non |
| `advantages` | les avantages, au moins un | oui |

Un **avantage** a :

| Membre | Sens | Obligatoire |
|---|---|---|
| `id` | une clé, unique dans l'accord | oui |
| `label` | un libellé (§2.3) | non |
| `period` | `{ "from"?, "to"? }` : les dates entre lesquelles l'avantage s'applique (bornes comprises), à l'intérieur de celles de l'accord | non |
| `target` | les lignes qu'il touche | oui |
| `when` | une expression (§8) qui doit être vraie : elle lit ce que lit un `when` de ligne (§9.1) pour une ligne d'article, et ce que lit une règle de panier (§9.9) pour une ligne du panier ; absente, elle est vraie | non |
| `effect` | ce qu'il fait : exactement un des effets ci-dessous | oui |
| `visibility` | `dealer` (défaut) ou `customer` : l'avantage peut-il être mentionné au client final | non |
| `combine` | `{ "mode": "stack" \| "best" \| "exclusive", "group"? }` ; `stack` par défaut. `group` est obligatoire avec `best` et refusé sinon | non |
| `priority` | un entier, 0 par défaut : l'ordre de traitement (le plus petit d'abord) | non |
| `activation` | comment cet avantage est mis en service, comme celle de l'accord | non |

**Cible.** Un objet avec au moins un de ces membres ; un membre contient un texte ou une liste de textes (un seul suffit), et chaque membre donné DOIT correspondre.

| Membre | La ligne … |
|---|---|
| `all` | est une ligne quelconque qui n'est pas une ligne eco (`true`, seul) |
| `product` | appartient à un article, ou à une instance, de ce produit |
| `range` | appartient à un produit de cette gamme ou d'une gamme au-dessous (§3) |
| `property`, `value` | est la ligne de cette propriété ; avec `value`, la propriété a cette valeur choisie (`value` demande `property`) |
| `semantic` | est la ligne d'une propriété, ou de sa valeur choisie, dont le code sémantique est celui-ci ou est au-dessous, par segments entiers (`operation.motor` touche `operation.motor.radio`, pas `operation.motorised`) |
| `discountCode` | a ce code remise |
| `line` | a cet identifiant de ligne |
| `kind` | est de ce genre : `base`, `option` ou `fee` ; jamais `eco` |
| `basketLine` | est cette ligne du panier (§9.9) ; il ne se combine pas avec un membre qui lit une ligne d'article |

Une ligne eco (§9.7) n'est jamais touchée : ni par `all` ni par aucun membre, et une cible de genre `eco` est invalide.

**Effets.** Exactement un parmi :

| Effet | Sens |
|---|---|
| `discount` | une liste de pourcentages, chacun au-dessus de 0 et au plus 100, appliqués en cascade comme ceux des conditions |
| `netPrice` | le prix d'achat de la ligne est ce montant, à la place de ce que donnent le tarif et les conditions : une chaîne décimale, ou `{ "grid": <table de l'accord>, "at": [expressions] }` qui lit une grille comme `grid` (§8.6), une expression par axe. Une cellule `null` ou absente ne donne aucun prix : l'avantage ne s'applique pas à cette configuration |
| `waive` | le prix d'achat de la ligne est 0 (`true`) |
| `amountOff` | un montant, au-dessus de 0, retranché du prix d'achat ; le résultat n'est jamais en dessous de 0 |
| `message` | un libellé (§2.3) simplement consigné dans la trace : aucun prix ne change |

**Application des accords.** Un lecteur qui applique des accords reçoit les accords, dans l'ordre choisi par le programme, et un **contexte** donné par le programme : la date (§13.2), l'identifiant du revendeur, les groupes du revendeur, le marché, les codes tapés et les avantages choisis par le revendeur. Rien ici ne lit une horloge ni une identité : le lecteur applique ce qu'on lui donne. Il traite chaque ligne du résultat, instances et panier compris, comme suit ; une ligne eco n'est pas touchée.

1. **Accords et avantages en vigueur.** Un accord est *inactif* quand l'un de ces cas se présente, vérifiés dans cet ordre, le premier donnant sa raison : son `activation` n'est pas remplie (`code-missing`, `not-chosen`, ci-dessous) ; `for.dealers`, `for.groups` ou `for.markets` n'est pas vrai (`not-for-dealer`, `not-for-group`, `not-for-market`) ; l'identifiant ou la version de son tarif n'est pas celui du résultat (`wrong-tariff`) ; la date est hors de `validFrom`–`validTo` (`out-of-period`). Un avantage d'un accord actif est inactif de la même façon pour son propre `activation` et son propre `period`. Une date est obligatoire dès qu'un accord, ou un avantage, a une période.
2. **Candidats.** Les candidats d'une ligne sont les avantages en vigueur dont la `target` correspond à la ligne et dont le `when` est vrai, dans cet ordre : `priority` la plus petite d'abord, puis l'ordre des accords donnés au lecteur, puis l'ordre des avantages dans le document. Un `netPrice` qui ne donne aucun prix est écarté (`no-price`).
3. **Lignes nettes.** Une ligne nette (§9.6) ne reçoit aucune remise, donc un `discount` et un `amountOff` sont refusés pour elle (`net-line`). Un avantage dont la `target` nomme la ligne (`line` ou `basketLine`) PEUT remplacer son prix par un `netPrice` ou l'annuler par `waive` ; une cible qui ne l'atteint que par `all`, `product`, `kind` et semblables, non.
4. **Cumul.** Si un candidat est `exclusive`, le premier l'emporte et tous les autres candidats sont refusés (`exclusive`). Parmi les candidats d'un même groupe `best` (le groupe est commun à tous les accords), seul est gardé celui qui, seul, laisse le prix d'achat le plus bas, le premier en cas d'égalité ; les autres sont refusés (`best-of:<groupe>`). Ensuite, s'il reste un `netPrice` ou un `waive`, le premier l'emporte et les autres sont refusés (`net-price`, `waived`) : un prix net ne s'ajoute jamais à une remise. Un `message` n'est jamais refusé.
5. **Prix.** Le prix d'achat part du montant de la ligne avec les remises des conditions (§13), **non arrondi**. Les candidats restants sont appliqués dans l'ordre : un `discount` multiplie, un `amountOff` retranche (jusqu'à 0 au plus bas), un `waive` donne 0, un `netPrice` donne son montant (arrondi par la règle d'arrondi du tarif). Le résultat est arrondi **une seule fois**, par la règle d'arrondi du tarif : `purchase = round(a × Π(1 − dᵢ / 100) …)`, les remises des conditions d'abord, puis les étapes des accords. `sale = round(purchase × coefficient)` comme au §13. Les totaux sont ceux du §13, calculés à partir de ces `purchase` et `sale`.

**Résultat.** Quand un lecteur applique des accords, chaque ligne porte, en plus de `purchase` et `sale`, `benefits` : les candidats de cette ligne dans l'ordre, chacun `{ "agreement", "advantage", "label"?, "effect", "value", "visibility", "status": "applied" | "refused", "reason"?, "by"? }`. Pour un refusé, `reason` est comme ci-dessus et `by` nomme le gagnant `{ agreement, advantage }` quand il y en a un ; pour un appliqué qui change le prix, `purchaseBefore` et `purchaseAfter` donnent les montants de part et d'autre (arrondis pour la lecture : seul le dernier arrondi compte). `value` est les remises, le montant, `true`, ou le texte du message dans la langue de l'entrée. Le résultat dans son ensemble porte `agreements`, une entrée par accord donné, dans cet ordre : `{ "id", "version", "appliedOn"?, "status": "active" | "inactive", "reason"?, "applied": [identifiants d'avantages], "refused": [{ "advantage", "reason" }], "inactive": [{ "advantage", "reason" }] }`. Un avantage qui ne s'est pas appliqué est dans `inactive` avec `out-of-period`, `code-missing`, `not-chosen`, `no-target` (aucune ligne ne correspond), `condition-false` (il a touché une ligne mais son `when` n'a jamais été vrai) ou `no-price`. `appliedOn` est la date donnée par le programme. Sans accord donné, le résultat est exactement celui du §13.

**Activation.** `automatic` (défaut) : l'avantage ou l'accord est en vigueur. `code` : il est en vigueur quand le programme passe un code qui correspond à `codeSha256` ; le membre `hint` est un libellé qui dit où trouver le code. `dealer-choice` : il est en vigueur quand le revendeur le choisit, le programme passant l'identifiant de l'accord ou de l'avantage. L'empreinte est le SHA-256, en hexadécimal, du texte UTF-8 `<agreement.id>:<CODE>`, `CODE` étant le code tapé sans les espaces autour et en majuscules. Elle évite que les codes se lisent dans le fichier ; elle n'évite pas qu'un code court se devine : ce qui protège le fournisseur, c'est qu'il recalcule la commande (§13.2, partie 2).

**Fournisseur et validité.** Un lecteur DOIT refuser un accord dont le `supplier` n'est pas le `supplier.id` du tarif, et un accord invalide (§15 règle 12). Les accords ne disent rien des avantages à proposer à un revendeur : le programme choisit les accords qu'il donne au lecteur.

### 13.2 La date d'un accord (informatif)

La date qui compte pour une période est **la date à laquelle la commande est lancée chez le fournisseur**, non la date du devis ni celle de la signature du client. Le lecteur la reçoit du programme (§13.1) et ne lit jamais d'horloge. Entre un devis et le lancement de la commande, un client prend le temps de décider : un programme qui chiffre avec des accords PEUT prévoir pour cela une date de commande, aujourd'hui plus un délai que le revendeur règle (un mois, par exemple), chiffrer le devis avec cette date, et avertir le revendeur quand une promotion se termine avant elle. Cette section décrit un usage ; elle n'impose rien, et le format ne garde pas de date prévue : c'est le programme du revendeur qui le fait.

### 13.3 Restrictions

Un fournisseur ne laisse pas chaque revendeur chiffrer tout : un produit n'est pas vendu dans un pays, un revendeur n'a pas la formation pour un moteur, une valeur est en cours de retrait. Un programme peut aussi retirer ce qu'il ne prend pas en charge, et un revendeur peut décider pour lui-même de ne pas chiffrer un produit. Les conditions (§13) PEUVENT les porter comme des **restrictions** : une liste de ce qu'un revendeur ne peut pas chiffrer, et de la façon dont un programme le montre. Une restriction ne change jamais un montant : elle grise, retire ou signale un produit, une gamme, une option (une propriété) ou une valeur d'une option, pendant le calcul (§11) et dans la liste des produits (§3.1).

```json
{ "oqf": "0.4", "supplier": "veltra",
  "codes": { "*": { "discounts": ["40"], "coefficient": "2" } },
  "restrictions": [
    { "id": "no-xl", "target": { "product": "awning_xl" }, "mode": "hide", "reason": "not-offered" },
    { "id": "screens-be", "target": { "range": "screens" }, "markets": ["BE"], "mode": "block", "reason": "market",
      "message": { "en": "Screens are not sold in Belgium through this dealer.", "fr": "Les screens ne sont pas vendus en Belgique par ce revendeur." } },
    { "id": "radio-gone", "target": { "property": "operation", "value": "radio" }, "reason": "discontinued",
      "message": "Radio motor discontinued: choose the wired motor." },
    { "id": "no-led", "target": { "property": "led" }, "mode": "hide", "by": "dealer", "message": "We do not quote LED strips." },
    { "id": "anthracite-delay", "target": { "property": "color", "value": "anthracite" }, "mode": "warn", "by": "program",
      "message": "Anthracite: six weeks of delay." } ] }
```

| Membre | Sens | Obligatoire |
|---|---|---|
| `id` | une clé (§2.1), unique dans le document ; elle est reprise dans le résultat | oui |
| `target` | ce qui est restreint (ci-dessous) | oui |
| `mode` | `hide`, `block` ou `warn` ; `block` par défaut | non |
| `by` | qui l'a décidé : `supplier` (défaut), `program` (le logiciel de chiffrage, pour ce qu'il ne prend pas en charge) ou `dealer` (le revendeur pour lui-même) ; cela ne change rien à l'effet et permet à un programme de dire d'où vient la restriction | non |
| `reason` | une clé qui classe la raison, pour les programmes : `market`, `not-offered`, `discontinued`, `training`, `season`, `dealer-choice` et autres ; ouvert | non |
| `message` | un libellé (§2.3) : la raison montrée à l'utilisateur, dans la langue du calcul (§2.7, avec repli comme tout libellé) | non, DEVRAIT |
| `tariff` | l'identifiant du tarif auquel la restriction s'adresse ; absent : tous les tarifs du fournisseur | non |
| `markets` | des codes de pays (§2.7) : la restriction ne s'applique que lorsque le marché du calcul est l'un d'eux | non |
| `exceptMarkets` | des codes de pays : la restriction ne s'applique que lorsque le marché du calcul n'est aucun d'eux | non |
| `period` | `{ "from"?, "to"? }` : les dates entre lesquelles la restriction s'applique, bornes comprises | non |

**Cible.** Un objet qui a au moins un de `range`, `product`, `property` et `value` ; chacun contient un texte ou une liste non vide de textes (un seul suffit), et chaque membre donné DOIT correspondre :

- sans `property`, la cible est des **produits** : les produits nommés par `product`, ou contenus dans une gamme nommée par `range` ou dans une gamme située en dessous (§3), ou les deux lorsque les deux sont donnés. Une gamme nommée seule est aussi restreinte dans la liste ;
- avec `property` et sans `value`, la cible est **une option** : cette propriété, dans les produits qu'atteignent `product` et `range` (tout produit qui l'a lorsqu'aucun des deux n'est donné) ;
- avec `property` et `value`, la cible est **une valeur d'une option** : cette valeur de cette propriété, dans les mêmes produits.

Une restriction d'un produit atteint chacun de ses articles, exemplaires de composants compris (§6). Un produit contenu dans plusieurs gammes est atteint par la restriction de l'une d'elles : elle nomme les produits que la gamme contient, alors qu'une restriction de marché (§3.1) limite un chemin d'accès.

**Quand une restriction s'applique.** Elle s'applique lorsque son `tariff`, s'il y en a un, est l'identifiant du tarif calculé, lorsque le marché du calcul (§3.1) est dans `markets` ou n'est pas dans `exceptMarkets`, si l'un des deux est donné, et lorsque la date donnée par le programme (§13.2) est dans `period`, si elle est donnée. Sans marché (`null`), une restriction qui a `markets` ou `exceptMarkets` ne s'applique pas : le calcul est indépendant du marché, comme au §3.1. Une date est requise dès qu'une restriction dont le `tariff` et les marchés conviennent a une `period` : un lecteur DOIT refuser de calculer sans elle, même lorsque la période n'atteindrait pas l'article. Plusieurs restrictions peuvent atteindre la même chose : le mode le plus strict l'emporte (`hide`, puis `block`, puis `warn`), et parmi celles de ce mode la première dans l'ordre (les documents dans l'ordre donné, puis l'ordre de `restrictions`).

**Effets.**

| Mode | Valeur d'une option | Option (propriété) | Produit, et gamme qui le contient |
|---|---|---|---|
| `hide` | absente de `allowed` ; listée dans les `restrictions` de la propriété avec le mode `hide`, pour qu'un programme l'écarte | non visible (§11.3) : la valeur `null`, aucune ligne, comme lorsque `visibleWhen` est faux | non listé (§3.1) ; un article de ce produit est `blocked` avec le message `restricted` et porte `"hidden": true` |
| `block` | absente de `allowed` ; listée dans les `restrictions` de la propriété, avec sa raison (grisée) | visible, avec la valeur qu'elle a sans saisie (son défaut, §5.5) et ses lignes ; listée dans `restrictions` ; elle ne peut pas être changée | listé avec `available: false` et sa `restriction` ; un article de ce produit est `blocked` avec le message `restricted` |
| `warn` | permise ; listée dans `restrictions` ; lorsqu'elle est choisie, le message `restricted` (avertissement) | visible et libre ; listée dans `restrictions` ; une saisie pour elle donne le message `restricted` (avertissement) | listé et commandable avec sa `restriction` ; un article de ce produit a le message `restricted` (avertissement) |

**Forcer un choix restreint.** Une saisie qui donne une valeur restreinte avec `hide` ou `block`, ou une valeur à une option restreinte avec `hide` ou `block`, n'est jamais utilisée : elle est listée dans `rejected` (§12), la propriété prend la valeur qu'elle a sans cette saisie, et l'article reçoit le message `restricted` (erreur) sur la propriété, avec la raison. L'article est alors `blocked` (§11.2) : un lecteur ne chiffre jamais un choix restreint comme s'il était permis, et ne l'écarte jamais en silence.

**Défauts.** Une valeur restreinte avec `hide` ou `block` n'est pas permise, donc jamais choisie par un défaut (§5.5) : un `default` qui la nomme est sauté et le candidat suivant est essayé, et `first` prend la première valeur encore permise. Lorsqu'aucun candidat ne reste, la propriété n'a pas de valeur, et `required` s'applique comme d'habitude : un programme qui restreint la seule valeur d'une option obligatoire rend l'article incomplet, et le dit. Une valeur restreinte avec `warn` PEUT être un défaut ; elle donne alors son avertissement. Une liaison verrouillée (§6) qui donne une valeur restreinte donne `binding-rejected`, comme pour toute valeur non permise.

**Le message `restricted`.** Sa gravité est `error` pour `hide` et `block`, `warning` pour `warn` ; `on` est la propriété (aucun pour un produit) ; il porte `restriction` (l'identifiant), `mode`, `by`, `reason` lorsqu'il y en a une, et `text` : le `message` de la restriction dans la langue du calcul, sinon un texte du lecteur qui nomme ce qui est restreint.

**Dans le résultat.** L'entrée d'une propriété visible (§12) porte `restrictions` lorsque la propriété est restreinte avec `block` ou `warn`, ou l'une de ses valeurs avec un mode quelconque : une entrée par restriction, celle de la propriété elle-même d'abord (sans `value`), puis celles de ses valeurs dans l'ordre des valeurs, chacune `{ "value"?, "restriction", "mode", "by", "reason"?, "text"? }`. Un programme écarte une valeur dont l'entrée a le mode `hide`, montre grisée avec son `text` une valeur avec `block`, et signale une valeur avec `warn` ; une valeur qui n'est pas permise pour une autre raison (`allowedWhen`, §5.2) n'a pas d'entrée, et le programme la montre comme il le fait sans restrictions. Une entrée de la liste (§3.1) porte `restriction`, le même objet sans `value`, et `available: false` pour `block`.

**Ordre avec les prix.** Les restrictions agissent pendant le calcul, avant tout prix : ce qui est caché ne produit aucune ligne, ce qui est bloqué garde son défaut. Les remises et coefficients des mêmes conditions (§13) et les accords (§13.1) s'appliquent ensuite aux lignes qui restent, exactement comme sans restrictions. Un lecteur qui applique des conditions avec restrictions à un résultat DOIT l'avoir calculé avec elles.

**Plusieurs documents.** Un lecteur PEUT recevoir plusieurs documents de conditions à la fois (ceux du fournisseur, du programme et du revendeur) : leurs restrictions s'additionnent, le mode le plus strict l'emportant, et leurs remises s'appliquent en cascade (§13.4). Chaque document DOIT être valide (§15 règle 13) et du fournisseur du tarif, faute de quoi le lecteur refuse de calculer.

**Version.** Les restrictions font partie du format depuis la 0.1 et ajoutent le membre `restrictions` ; des conditions qui n'en ont pas se lisent comme avant. Un lecteur qui n'implémente pas cette section DOIT refuser des conditions qui ont `restrictions`, plutôt que de les ignorer : une restriction ignorée est un produit chiffré qui ne devrait pas l'être.

---

### 13.4 Couches de conditions

Les conditions d'un revendeur viennent souvent de plusieurs mains : le fournisseur accorde ses remises, un programme ou une centrale d'achat ajoute les siennes, et le revendeur ajoute une remise à lui et fixe son coefficient de vente. Chacun écrit un document de conditions (§13) et nomme sa **couche**. Un lecteur qui reçoit plusieurs documents les applique ensemble, l'un après l'autre : les remises **s'enchaînent en cascade**, et les restrictions s'additionnent.

```json
[ { "oqf": "0.4", "id": "veltra-dealers-2027", "layer": "supplier", "supplier": "veltra",
    "validFrom": "2027-01-01", "validTo": "2027-12-31",
    "codes": { "pergola":   { "discounts": ["35"], "coefficient": "1.8" },
               "accessory": { "discounts": ["20"], "coefficient": "2" } } },
  { "oqf": "0.4", "id": "buying-group", "layer": "program", "supplier": "veltra",
    "codes": { "*": { "discounts": ["3"] } } },
  { "oqf": "0.4", "id": "dealer-own-2027", "layer": "dealer", "supplier": "veltra",
    "validFrom": "2027-01-01", "validTo": "2027-06-30",
    "codes": { "pergola": { "discounts": ["2.5"], "coefficient": "2.2" } } } ]
```

| Membre | Sens | Par défaut |
|---|---|---|
| `layer` | qui détient les conditions : `supplier` (fournisseur), `program` (programme) ou `dealer` (revendeur) | `supplier` |
| `id` | une clé qui nomme le document dans la trace | aucun |

**Ordre.** Les couches sont appliquées fournisseur, puis programme, puis revendeur, quel que soit l'ordre dans lequel le programme les donne ; les documents d'une même couche sont appliqués dans l'ordre donné.

**Remises.** Pour une ligne de montant `a` et de code de remise `k`, chaque couche applique les remises de sa règle pour `k` (le code, sinon `*`, sinon aucune), après celles des couches précédentes, et le résultat est arrondi **une seule fois**, avec la règle d'arrondi du tarif :

- `purchase = round(a × Π sur les couches Π(1 − dᵢ / 100))`

Une ligne nette et une ligne éco ne prennent aucune remise d'aucune couche (§13). Les accords particuliers du fournisseur (§13.1) agissent après toutes les couches, sur le même montant non arrondi, avant cet arrondi unique (§13.1).

**Coefficient.** Le coefficient de vente d'une ligne est le `coefficient` de la **dernière** couche, dans l'ordre ci-dessus, dont la règle pour son code en donne un ; 1 lorsqu'aucune couche n'en donne. Un revendeur qui écrit son propre coefficient remplace ainsi celui que conseille le fournisseur, et une couche qui n'ajoute que des remises (une centrale d'achat) omet le coefficient. `sale = round(purchase × coefficient)` comme au §13. Une règle PEUT omettre `coefficient`, dans un document seul aussi, où il vaut alors 1.

**Restrictions.** Les restrictions de toutes les couches s'additionnent (§13.3) : sur une cible, le mode le plus strict l'emporte, `hide` sur `block` sur `warn`. Une couche ne lève ni n'adoucit jamais une restriction d'une autre couche : aucun membre d'un document de conditions ne le fait, et un `warn` du revendeur sur une valeur que le fournisseur bloque la laisse bloquée. Une restriction sans `by` prend la couche de son document comme `by`.

**Dates et fournisseur.** Chaque couche a ses propres `validFrom` et `validTo`. Lorsque le programme donne la date de la commande chez le fournisseur (§13.2), un lecteur DOIT refuser d'appliquer les couches si l'une d'elles n'est pas en vigueur à cette date : il ne chiffre jamais avec une partie des couches. Chaque couche DOIT être valide (§15 règle 13) et du fournisseur du tarif (§13), faute de quoi le lecteur les refuse toutes.

**Trace.** Lorsque les conditions sont données en liste (même une liste d'un seul document), le résultat dit quelle couche a donné quoi :

- chaque ligne porte `layers`, une entrée par document dans l'ordre d'application : `{ "layer", "id"?, "code"?, "discounts", "coefficient"?, "purchase" }`. `code` est la règle utilisée (le code ou `*` ; absent lorsque la couche n'a pas de règle pour la ligne), `discounts` les remises que la couche a appliquées (vide pour une ligne nette ou une ligne éco), `coefficient` celui qu'elle donne, et `purchase` l'achat après cette couche, arrondi avec la règle du tarif. Le `purchase` de la dernière entrée est l'achat de la ligne avant les accords.
- chaque article (instances de composants comprises) porte `purchaseByLayer`, une entrée par document : `{ "layer", "id"?, "purchaseUnitTotal", "purchaseTotal" }`, calculée comme `purchaseUnitTotal` et `purchaseTotal` (§13) à partir du `purchase` de cette couche sur chaque ligne et du `purchaseTotal` de cette couche sur chaque instance ; `null` lorsque l'article n'a pas de total. Un panier (§9.9) porte `purchaseByLayer` avec `purchaseTotal` seulement, la somme de ceux de ses articles et de ses lignes propres.

Un document seul donné tel quel, hors d'une liste, donne le résultat du §13 sans la trace. Les deux formes, et les membres qu'ajoutent les restrictions (§13.3) et les accords (§13.1), sont décrits par `priced-result.schema.json`.

Avec les trois couches ci-dessus, une ligne de pergola de 4210.00 est achetée 4210.00 × 0,65 × 0,97 × 0,975 = 2588,0446…, soit `2588.04` ; sa trace donne `2736.50` après le fournisseur, `2654.41` après la centrale et `2588.04` après le revendeur, et elle est vendue `round(2588.04 × 2.2) = 5693.69`. Une ligne d'accessoire de 333.33 est achetée `258.66` (20 %, puis 3 % ; le revendeur n'a pas de règle pour elle) et vendue avec le coefficient 2 du fournisseur, `517.32`. Les cas de `conformance/0.1/valid/conditions-layers` vérifient ces montants, le refus d'une couche hors de sa période et les restrictions de deux couches sur les mêmes valeurs.

**Version.** Les couches font partie du format depuis la 0.1 et ajoutent les membres `layer` et `id` ; `coefficient` devient facultatif dans une règle. Un lecteur qui n'implémente pas cette section DOIT refuser de chiffrer avec plus d'un document de conditions, et refuser un document qui a `layer` ou une règle sans `coefficient`, plutôt que d'en appliquer une partie.

## 14. Cas de conformité

Un fichier de conformité est `{ "oqf": "0.4", "cases": [ … ] }`. Un cas est :

```json
{ "id": "led-4500", "description": "LED lighting on a 4.5 m pergola",
  "input": { "product": "bioclim_px", "values": { "width": 4500, "lighting": "led" } },
  "expect": {
    "status": "ok", "unitTotal": "9630.00",
    "properties": { "lighting": { "value": "led", "visible": true, "allowed": ["none", "led"] } },
    "lines": [ { "id": "base", "amount": "9140.00", "discountCode": "pergola" } ],
    "messages": [ { "code": "rule", "rule": "max_area" } ],
    "components": { "left_screen": [ { "status": "ok", "unitTotal": "1620.00" } ] } } }
```

Un cas PEUT aussi avoir `conditions` (un document de conditions, §13, ou une liste de documents, les couches du §13.4), `agreements` (des documents d'accord, §13.1) et `context` (`date`, `codes`, `dealer`, `groups`, `choices` : ce que donne le programme, §13.1). Les restrictions de `conditions` s'appliquent alors au calcul (§13.3), avec la `date` de `context`, et le résultat comparé est le résultat chiffré avec les conditions et les accords (§13) : ses lignes portent `purchase` et `sale`, et avec une liste `layers`. Un cas dont l'`expect` est `{ "refused": true }` réussit lorsque le lecteur refuse les conditions (une couche hors de sa période, §13.4).

`expect` est comparé au résultat comme suit ; les membres absents ne sont pas vérifiés.

- `status`, `unitTotal`, `total`, `orderCode`, `market`, et pour un cas avec `conditions` `purchaseTotal` et `saleTotal` : égalité. `hidden` : égalité ; `false` attend que le membre soit absent. `purchaseByLayer` (§13.4) : exactement ces entrées, dans cet ordre, chacune égale en JSON (montants comparés comme du texte).
- `properties` : pour chaque propriété listée, chaque membre listé (`value`, `visible`, `origin`, `allowed`, `restrictions`) est égal ; un `restrictions` vide attend que le membre soit absent. Les nombres sont comparés numériquement.
- `lines` : les lignes propres de l'article sont exactement celles-ci, dans cet ordre ; pour chacune, les membres listés sont égaux (montants comparés comme du texte : `"9630"` n'est pas `"9630.00"` ; `layers`, §13.4, égal en JSON).
- `eco` : les entrées de `eco` sont exactement celles-ci, dans cet ordre (aucune lorsque le résultat n'en a pas) ; pour chacune, les membres listés (`scheme`, `taxCategory`, `unitAmount`, `total`) sont égaux, les montants comme du texte.
- `measures` : les entrées de `measures` sont exactement celles-ci, dans cet ordre (aucune lorsque le résultat n'en a pas) ; pour chacune, les membres listés (`id`, `unit`, `value`, `total`) sont égaux, les nombres comparés numériquement.
- `performances` : les entrées de `performances` sont exactement celles-ci, dans cet ordre (aucune lorsque le résultat n'en a pas) ; pour chacune, les membres listés (`id`, `value`, `unit`, `unitText`, `standard`) sont égaux ; les nombres sont comparés numériquement, et un texte n'est jamais égal à un nombre.
- `certifications` : les entrées de `certifications` sont exactement celles-ci, dans cet ordre (aucune lorsque le résultat n'en a pas) ; pour chacune, les membres listés (`id`, `scheme`, `label`, `reference`, `level`, `validTo`) sont égaux.
- `messages` : les messages de l'article sont exactement ceux-ci, dans n'importe quel ordre ; chaque message attendu correspond à un message du résultat sur ses membres listés (`code`, `rule`, `severity`, `on`, `instances`, `restriction`, `mode`, `by`, `reason`, `text` ; `text` est le message dans la langue de l'entrée, avec ses catalogues, §2.8).
- `components` : pour chaque composant listé, les exemplaires sont exactement aussi nombreux, et chacun est comparé récursivement.
- `assembly` : un objet, identifiant de composant → `"integrated"`, `"supplied"` ou `null` : l'entrée de ce composant dans le résultat porte cet `assembly` (`null` : elle n'en porte aucun, §6).
- `ignored` : égalité, comme tableau de textes, dans cet ordre.
- `steps` : les entrées de `steps` sont exactement celles-ci, dans cet ordre (aucune lorsque le résultat n'en a pas) ; pour chacune, les membres listés (`id`, `complete`) sont égaux.
- `visual` : égalité en JSON, nombres comparés numériquement.

Un **cas de panier** a une `input` avec `items` à la place de `product`, l'entrée d'un panier (§9.9) : `{ "items": [ input, … ], "market"?, "language"? }`. Son `expect` est comparé au résultat du panier :

- `status`, `itemsTotal`, `total`, `market` : égalité (montants comparés comme du texte) ;
- `lines` : les lignes du panier sont exactement celles-ci, dans cet ordre ; pour chacune, les membres listés sont égaux (comme les `lines` d'un article) ;
- `messages` : les messages du panier sont exactement ceux-ci, dans n'importe quel ordre (comme les `messages` d'un article) ;
- `items` : un tableau avec exactement autant d'entrées que l'entrée a d'articles, dans le même ordre ; chaque entrée est un objet `expect` d'article, comparé au résultat de cet article comme ci-dessus (un objet vide `{}` ne vérifie rien pour cet article).

Il n'y a **aucune tolérance** : les montants coïncident jusqu'au dernier chiffre. Un lecteur est conforme pour un tarif lorsque tous les cas du tarif passent, et conforme à la présente spécification lorsqu'il passe aussi les cas publiés avec elle (`examples/` et, lorsqu'il existe, `conformance/`).

---

## 15. Validation

Un tarif est **valide** lorsqu'il respecte le schéma et que tout ce qui suit est vrai. Un lecteur DOIT refuser un tarif invalide. Les règles 1 à 9 et 11 s'appliquent à tout document de tarif ; la règle 10 s'applique à un paquet ; la règle 12 s'applique à un accord particulier du fournisseur (§13.1) et la règle 13 aux conditions du revendeur (§13, §13.3, §13.4), qui sont des documents à part.

1. Chaque identifiant, mot réservé et règle d'unicité des §2.1 et §4.1 est respecté : propriétés, valeurs calculées, constantes et composants ensemble ; identifiants de ligne, qui diffèrent aussi des identifiants des propriétés ; identifiants de règle ; identifiants de groupe ; identifiants d'étape du parcours (§5.7) ; et, entre eux, les identifiants des lignes de panier et ceux des règles de panier (§9.9). `item` est un mot réservé (§2.1).
2. Chaque référence existe : groupes listés dans une entrée de `steps` (et un groupe est dans une étape au plus, §5.7), blocs dans `use`, produits dans `ranges` et `accepts`, tables et colonnes dans les fonctions et `valuesFrom`, groupes, codes remise, identifiants de ligne dans `percent … of`, composants dans `count`, `present` et les chemins, propriétés dans `bind`, `on` et `combination … of`. Une liste `percent … of` ne nomme que des lignes qui viennent avant la ligne, n'ont pas un niveau plus haut et ne sont pas des lignes `eco` (§9.2), et une ligne de type `base` n'utilise pas `of: "base"`.
3. Chaque expression s'analyse, chaque nom se résout (§8.4 ; `measure.<id>` nomme une mesure de la définition effective, `performance.<id>` une performance de celle-ci), chaque fonction existe avec un nombre d'arguments correct (`grid` a un argument par axe de sa table, et `at` aussi), une constante liste n'est lue qu'à droite de `in` (§4.2), chaque nom de l'expression d'un agrégat se résout dans au moins un produit accepté par son composant (§8.6), `c.<name>` ne nomme jamais l'identifiant de base d'un composant à positions (§6), une ligne ou une règle de panier ne lit que `market` et les agrégats sur `items`, `item.product` et `item.total` ne se lisent que dans l'expression d'un tel agrégat, et `items.<name>` n'est jamais écrit (§9.9), et chaque argument d'un libellé de message (§2.9 : un `message` de règle, un `message` de règle de panier, `orderCode`, un texte `unavailable`, un `message` de marché), dans le document et dans les catalogues, se résout, et chaque libellé de message est valide (un texte à argument typé est un texte ICU valide).
4. Les chaînes `use`, les valeurs calculées et l'imbrication des composants ne sont pas circulaires, et la présence d'un composant ne dépend pas d'elle-même par `count` et `present` (§6).
5. Les définitions de propriétés d'un parent, et les `presentWhen`, `visibleWhen` et `bind` de ses composants, ne lisent pas `c.<name>` ni `measure.<id>` et n'utilisent pas d'agrégat, directement ou par des valeurs calculées (§6) ; la `value` d'une mesure ne lit pas de mesure (§4.4), et aucune définition de propriété, aucun membre de composant et aucune mesure ne lit une performance, pas plus que la `value` d'une performance (§4.5).
6. Les dépendances vont de l'étape `order` vers l'étape `quote` (§5.6) : aucune définition d'une propriété de l'étape `quote` (son `visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required`, `where`, son `price` ou celui de ses valeurs), aucune ligne visible du client (son prix ou son `when`), lignes de panier visibles du client comprises (§9.9 : les expressions d'un agrégat sur `items`), aucun `presentWhen` ni `visibleWhen` de composant, aucun `bind` vers une propriété de l'étape `quote` de l'enfant, et aucune mesure (§4.4), aucune performance (§4.5) et aucun `when` de certification (§4.6), ne lit une propriété de l'étape `order`, directement, par des valeurs calculées ou par `c.<name>` ; une propriété de l'étape `order` qui produit des lignes a `lineVisibility` à `dealer`.
7. Une propriété n'a pas à la fois son propre `price` et des valeurs chiffrées (§9.1).
8. Chaque ligne de `lines`, chaque ligne de panier (§9.9 : son propre `discountCode`, sinon `tariff.defaultDiscountCode`), et chaque propriété ou valeur avec un `price`, finit par avoir un code remise (§9.4), quelle que soit sa condition.
9. Les formes des tables sont correctes : valeurs d'un axe numérique, des nombres JSON strictement croissants, valeurs d'un axe de texte distinctes (`null` une fois au plus), `lookup` d'un axe de texte égal à `exact`, `values` d'une grille imbriqué sur un niveau par axe avec des tailles égales aux tailles des axes, longueurs de rangée égales au nombre de colonnes, types de cellule égaux aux types de colonne, clés uniques.
10. Chaque cas des fichiers de conformité du paquet passe (pour un paquet).
11. Toute autre exigence des §2 à §10 qui peut se vérifier sans calculer le tarif est respectée. En particulier : les identifiants de valeur sont uniques dans leur propriété, les identifiants de code remise sont uniques, les identifiants de gamme sont uniques dans tout l'arbre (§3, §5.1) ; `data` n'a pas de clé `code` ni `label` (§5.1) ; `step` d'une propriété et `rounding.step` sont supérieurs à 0 (§3, §5.3) ; `min` d'un composant n'est pas supérieur à son `max`, pris égal à `1` quand `max` est absent (`"min": 2` seul est refusé ; `"max": null` signifie pas de maximum), et avec `presentWhen` `min` vaut 0 ou est absent et `max` vaut 1 ou est absent (§6) ; les n-uplets d'une combinaison ont un scalaire par propriété de `of`, chacun `null` ou du type de sa propriété, et `of` nomme des propriétés distinctes (§10.1) ; les dates sont des dates du calendrier et `validFrom` n'est pas postérieur à `validTo` ; toute balise de langue (les clés d'un libellé ou d'une description, `defaultLanguage`, `languages`, les clés de `translations`, le `language` d'un catalogue) a la forme du §2.7 et une langue de l'ISO 639-1 (ou de l'ISO 639-2/3 si elle n'a pas de code à deux lettres) et une écriture et un pays qui existent, tout code de pays (`markets`, `defaultMarket`, `only`, `except`) est un code ISO 3166-1 alpha-2 attribué, en majuscules (un valideur DOIT vérifier la forme et l'appartenance aux deux listes ; `EU`, `UK`, `419` et les codes alpha-3 sont refusés) ; `languages`, lorsqu'il est donné, liste la langue par défaut, sans répétition, et chacune de ses langues autres que celle par défaut a au moins un texte, en ligne ou dans un catalogue déclaré ; chaque fichier que `translations` déclare existe, porte le nom `<balise>.json` de sa clé, a ce `language`, et n'a que des clés qui suivent le §2.8 et des libellés de message valides ; les restrictions `markets` ont exactement l'un de `only` et `except`, une liste non vide, un `mode` valide, des pays de `tariff.markets` lorsqu'il est donné, n'élargissent pas la restriction de leur parent et n'assouplissent pas son mode (§3.1), et `defaultMarket` est dans `markets` ; les codes d'unité et la devise ont la forme que la partie 0 §2 leur donne (un valideur n'est pas tenu de les chercher dans les registres) ; `positions` a au moins deux identifiants distincts, et `assembly` vaut `integrated` ou `supplied` (§6) ; le chemin d'un média est relatif et sans `..` (§2.4) ; `level` est un entier de 0 à 9, et un `percent` de `lower` a un niveau d'au moins 1 (§9.2) ; une gamme contient des produits ou des gammes, non les deux (§3), et son `display` a la forme du §3 ; une `description` a la forme du §2.6 (un texte, ou des variantes avec le membre `default`, les autres textes ayant pour clés des balises de langue de deux ou trois lettres) ; une mesure a une `unit` de la forme du §2.5 et une `value` (§4.4), et un identifiant de mesure a la même unité dans tout le tarif ; une ligne de panier a le type `fee` ou aucun, aucun `scheme` et aucun `markets`, un `percent` d'une ligne de panier n'est pas de `base` et liste des lignes de panier qui la précèdent sans niveau plus haut, et le `on` d'une règle de panier est une ligne de panier (§9.9) ; une ligne de type `eco` a un `scheme`, aucune autre n'en a, le `scheme` a la forme du §9.7 et une seule catégorie de taxe dans tout le tarif, et une `taxCategory` a la forme du §9.8 ; une performance a une `value` (§4.5), une `unit` de la forme du §2.5, un `unitText` et un `standard` qui sont des textes non vides, et un identifiant de performance a la même `unit` et le même `unitText` dans tout le tarif ; une certification a un `id` identifiant unique dans sa liste, un `scheme` de la forme du §4.6 et un `validTo` qui est une date du calendrier, et les certifications du fournisseur et des gammes n'ont pas de `when` (§4.6) ; dans un `visual`, `type` a la forme du §12.1, `type`, `supplier`, `model` et `fidelity` sont des textes, et `fidelity` vaut `realistic`, `similar` ou `example` ; `prompt` d'une propriété vaut `recommended` ou `optional` (§5.7) ; un média a un `role` parmi `photo`, `icon`, `drawing`, `document` et `model`, et un `fallback` qui est un chemin relatif comme `path` (§2.4).

12. La règle 12 s'applique à un **document d'accord** (§13.1), non à un tarif. Le document est conforme à `agreement.schema.json`, et : toute date est une date du calendrier, `validFrom` n'est pas après `validTo`, et `from` n'est pas après `to` dans une `period` ; les identifiants d'avantages sont uniques ; chaque `when` et chaque expression de `at` s'analyse ; un effet a exactement un membre ; les pourcentages d'un `discount` sont au-dessus de 0 et au plus 100 et un `amountOff` est au-dessus de 0 ; un `netPrice` qui lit une grille nomme une table de l'accord et donne une expression par axe, et les tables d'un accord sont des grilles de la forme de la règle 9 ; un `activation` de mode `code` a un `codeSha256` de 64 chiffres hexadécimaux et aucun autre mode n'en a ; le mode `best` a un `group` et aucun autre mode n'en a ; une `target` a au moins un membre, `all` est seul, `value` vient avec `property`, `basketLine` ne se combine pas avec un membre qui lit une ligne d'article, et le genre `eco` est refusé ; chaque code de pays de `for.markets` est valide (règle 11). Quand l'accord est vérifié contre le tarif auquel il s'applique : `supplier` et `tariff.id` sont ceux du tarif, `currency`, quand elle est présente, est sa `tariff.currency`, et chaque produit, gamme, propriété, valeur, ligne, code remise et ligne de panier que nomme une `target` y existe. Un validateur DEVRAIT avertir pour un `semantic` qu'aucune propriété ni valeur du tarif n'a, pour des `tariff.versions` qui ne listent pas la version du tarif, et pour la `period` d'un avantage qui ne rencontre pas la validité de l'accord (elle ne s'applique jamais).

13. La règle 13 s'applique à un **document de conditions** (§13, §13.3, §13.4), non à un tarif. Le document est conforme à `conditions.schema.json`, et : `layer` est `supplier`, `program` ou `dealer` et `id` est une clé ; chaque règle de `codes` a `discounts`, chacune de 0 à 100, bornes comprises (son `coefficient` peut être absent, et il est strictement supérieur à 0 quand il est présent) ; toute date est une date du calendrier, `validFrom` n'est pas après `validTo`, et `from` n'est pas après `to` dans une `period`, qui a au moins l'un des deux ; les identifiants de restriction sont uniques ; `mode` est `hide`, `block` ou `warn` et `by` est `supplier`, `program` ou `dealer` ; une `target` a au moins un de `range`, `product`, `property` et `value`, et `value` vient avec `property` ; une restriction a au plus un de `markets` et `exceptMarkets`, et leurs codes de pays sont valides (règle 11) et non répétés. Quand les conditions sont vérifiées contre le tarif auquel elles s'appliquent : `supplier` est le `supplier.id` du tarif, et pour une restriction dont le `tariff` est l'identifiant de ce tarif, chaque gamme, produit, propriété et valeur que nomme sa cible y existe (une propriété dans au moins un des produits que la cible atteint ; une valeur parmi les valeurs de cette propriété). Une restriction sans `tariff` peut nommer ce qu'a un autre tarif du fournisseur : ce que ce tarif n'a pas n'est pas atteint.

Un bloc est vérifié dans le contexte de chaque produit qui l'utilise. Dans un paquet de la `0.1` ou de la `0.2`, un fichier présent mais non listé dans le manifeste donne un avertissement et n'est jamais lu. Un paquet qui enfreint le §1.1 ou le §1.2 (à partir de la `0.3` un fichier non listé, un lien symbolique, une empreinte qui ne correspond pas, une clé définie deux fois, un fichier inclus qui en inclut un autre, un chemin dangereux, un manifeste qui ne décrit pas `tariff.json`, un catalogue déclaré qui manque) est rejeté : un lecteur NE DOIT PAS le lire.

Un valideur DEVRAIT aussi avertir d'un fichier non déclaré dans `translations/`, d'une clé de catalogue qui ne désigne aucun texte du tarif, d'un texte comparé à `market` qui n'est pas un code de pays, et donner la couverture de chaque langue déclarée (§2.8). Il DEVRAIT aussi avertir lorsqu'une propriété lit une propriété déclarée après elle (§11.2), lorsqu'un bloc n'est utilisé par aucun produit, lorsque le `price` d'une propriété `number` ne lit pas cette propriété, directement ou par une valeur calculée (un forfait là où un prix à l'unité était sans doute voulu, §9.1), et lorsqu'une constante ou une entrée `data` est un texte qui a la forme d'une chaîne décimale (`"71.67"`) : c'est un texte, et le plus souvent on voulait un nombre (§4.2).

---

## 16. Hors de la version 0.4

Laissé à des versions ultérieures, avec le module qui les contiendra : des restrictions par région en dessous du pays (une subdivision de l'ISO 3166-2, que la saisie ne porte pas), par étape, par quantité ou par une condition sur les valeurs de l'article (une expression dans une restriction : « pas de moteur radio au-dessus de 5 m » ; les règles du tarif, §10, le font pour le fournisseur), et des restrictions d'une ligne ou d'un composant autrement que par son produit (§13.3) ; des remises d'une couche sur le prix de vente (une remise au client), et une couche qui lève une restriction d'une autre (§13.4) ; une ligne supplémentaire ajoutée par un accord (un cadeau, une prestation), un plafond sur le total des avantages d'une ligne, un seuil sur les montants d'achat dans `when`, la signature juridique d'un accord et sa preuve, le passage des remises du §13 dans un accord de base (les conditions du §13 et les accords du §13.1 vivent côte à côte), un seuil ou une ligne de panier qui lit les montants **après** les conditions du revendeur (un port gratuit au-dessus d'un montant d'achat ; le panier est calculé à partir du tarif et de la saisie seuls, donc ses montants sont des montants catalogue, §9.9), un choix ou une valeur faits une fois pour tout le panier (un mode de livraison, une adresse de livraison, un fichier d'impression : les articles portent leurs propres propriétés), une ligne de panier restreinte à certains marchés (elle lit `market` dans son `when`), des lignes de contribution écologique d'un panier et leurs totaux par éco-organisme, des lignes de panier dans un fichier inclus, un panier dans le mode compilé d'un lecteur ; une fonction qui donne la question suivante, et des réglages du parcours de saisie propres au revendeur (le programme choisit son mode, §5.7) ; un vocabulaire des membres communs du §12.1.1 fermé par le format (il reste ouvert ; le lecteur ne vérifie que la forme des membres réservés) ; une demande de changement de saisie depuis le dessin comme fonction du lecteur (le §12.3 décrit l'usage, le lecteur calcule la saisie comme n'importe quelle autre) ; variantes, extensions et sous-éléments d'usage privé des balises de langue, arguments ICU `date`, `time` et `choice` et squelettes de nombre, genre et autres accords grammaticaux au-delà de `select`, textes des libellés de `media` et de `visual` dans les catalogues, un marché par ligne de commande autre que celui de l'article, signatures de paquet (00), plusieurs fournisseurs dans un paquet (01), valeurs libres pour un choix (02), prix par paliers de quantité (05), l'échange de conditions commerciales autres que les accords du §13.1 (13), pont vers un configurateur (14). La commande et son accusé de réception sont dans la partie 2. Le vocabulaire des codes de sens et les profils sont publiés à part (`profiles/`).
