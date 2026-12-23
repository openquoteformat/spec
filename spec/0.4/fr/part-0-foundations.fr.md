# OpenQuote Format 0.4 : partie 0, les fondations (brouillon de travail)

Statut : **brouillon de travail 0.4**. Ce fichier est la **traduction française** du texte normatif anglais [part-0-foundations.md](../en/part-0-foundations.md). En cas de différence, le texte anglais fait foi.

Cette partie donne ce sur quoi les autres s'appuient : les documents auxquels elles renvoient, le sens des mots qu'elles emploient, et ce que veut dire « être conforme ».

Sommaire : 1 Parties · 2 Références normatives · 3 Termes et définitions · 4 Conformité · 5 Versions · 6 Changements depuis la 0.3 · 7 Changements antérieurs (0.1 vers 0.3) · 8 Sécurité

---

## 1. Parties

| Partie | Fichier | Contenu |
|---|---|---|
| 0 | `part-0-foundations.fr.md` | Références, termes, conformité (ce fichier) |
| 1 | `oqf-0.4.fr.md` | Base : document de tarif, expressions, calcul, résultat, conditions du revendeur, leurs couches et leurs restrictions, accords particuliers, cas de conformité |
| 2 | `part-2-order.fr.md` | Commande et accusé de réception (module facultatif) |
| 3 | `part-3-print.fr.md` | Impression : documents faits à partir d'un paquet, en HTML et en PDF (module facultatif) |
| A | `annex-a-functions.fr.md` | Référence des fonctions de la partie 3, générée à partir de `print/0.4/functions.json` (normative) |
| 4 | `part-4-factory.fr.md` | Usine : bons de commande fournisseur, de la commande au plan de remplissage et aux bons PDF à champs (module facultatif) |
| 5 | `part-5-edition.fr.md` | Édition du revendeur : ce qu'un revendeur met en avant, renomme et imprime à partir d'un tarif, sous quel nom et à quels prix (module facultatif) |

Les profils (`profiles/`) et les guides (`guides/`) ne sont pas normatifs.

---

## 2. Références normatives

| Référence | Sert à |
|---|---|
| RFC 2119, *Key words for use in RFCs to Indicate Requirement Levels* | DOIT, NE DOIT PAS, DEVRAIT, PEUT |
| RFC 8259, *The JavaScript Object Notation (JSON) Data Interchange Format* | tous les documents |
| RFC 7493, *The I-JSON Message Format* | pas deux membres du même nom dans un objet (§8) |
| RFC 3629, *UTF-8, a transformation format of ISO 10646* | l'encodage de tous les documents |
| JSON Schema, draft 2020-12 | les schémas de `schemas/0.4/` |
| Le standard Unicode | points de code, ordre des textes, correspondance simple de casse |
| ISO 4217, *Codes pour la représentation des monnaies* | `tariff.currency` |
| ISO 8601-1, dates du calendrier sous la forme `AAAA-MM-JJ` | toutes les dates |
| BCP 47 (RFC 5646), *Tags for Identifying Languages*, restreint comme le dit la partie 1 §2.7 | les balises de langue des libellés, des descriptions et des catalogues |
| RFC 4647, *Matching of Language Tags*, section 3.4 (recherche) | la chaîne de repli d'un texte (partie 1 §2.3) |
| ISO 639-1 (codes de langue à deux lettres ; ISO 639-2/3 lorsqu'une langue n'en a pas) et ISO 15924 (écritures à quatre lettres) | la langue et l'écriture d'une balise de locale |
| Règles de pluriel du CLDR Unicode et ICU MessageFormat (le sous-ensemble de la partie 1 §2.9) | les catégories de pluriel et les libellés de message à arguments |
| Langage de gabarit Liquid (LiquidJS 10 l'implémente) | les gabarits de la partie 3 §5 |
| CommonMark | les pages Markdown de la partie 3 §6 |
| HTML Living Standard ; CSS Paged Media Module Level 3 ; CSS Fragmentation Module Level 3 | les documents de la partie 3 et leurs pages |
| ISO 32000 (PDF) et ISO 19005 (PDF/A) | la sortie PDF de la partie 3 §8 et §11 |
| ISO/IEC 18004 (code QR) | `qrcode` de la partie 3 §11.1 |
| Recommandation 20 de la CEE-ONU, *Codes des unités de mesure utilisées dans le commerce international* | les unités |
| ISO 3166-1, codes de pays alpha-2 (en majuscules, codes attribués seulement) | les marchés, le pays d'une balise de locale et les adresses (partie 1 §2.7) |
| FIPS 180-4, *Secure Hash Standard* (SHA-256) | les empreintes des fichiers d'un paquet et des tarifs |
| RFC 6902, *JavaScript Object Notation (JSON) Patch*, et RFC 6901, *JavaScript Object Notation (JSON) Pointer* | pour information : les changements d'un visuel (partie 1 §12.2) |
| Spécification du format ZIP (APPNOTE), entrées compressées (deflate) ou stockées | le paquet `.oqf` |

Pour information : EN 12216 (fermetures, stores extérieurs et stores intérieurs : terminologie), EN 12433 (portes industrielles, commerciales et de garage, et portails : terminologie) et EN 12519 (fenêtres et portes pour piétons : terminologie) sont la base du vocabulaire des profils.

---

## 3. Termes et définitions

**tarif** : la description, par un fournisseur, de produits qu'on peut configurer et de leurs prix, pour une période.

**document de tarif** : le document JSON qui contient un tarif (partie 1 §3).

**paquet** : un document de tarif avec ses parties, ses cas de conformité et ses médias, sous forme de dossier ou d'archive ZIP (partie 1 §1.1).

**fournisseur** : celui qui publie un tarif et qui fabrique ou fournit les produits.

**revendeur** : celui qui configure des produits pour un client final, les achète au fournisseur et les revend.

**client final** : celui à qui le revendeur vend.

**produit** : tout ce qu'on peut configurer et chiffrer (partie 1 §4).

**bloc** : un ensemble de définitions partagé par plusieurs produits (partie 1 §4).

**définition effective** : la définition d'un produit une fois ses blocs fusionnés (partie 1 §4.1).

**propriété** : ce que l'utilisateur choisit ou saisit : un choix, un nombre, un oui ou non, un texte (partie 1 §5).

**valeur** : un des choix d'une propriété de type choix ; aussi, le contenu courant de toute propriété.

**option** : dans le langage du métier, une propriété dont les valeurs ont un prix. Ce n'est pas une construction à part du format.

**composant** : une place, dans un produit, où peut aller un autre produit (partie 1 §6).

**exemplaire** : un produit placé dans un composant.

**article** : un produit en cours de calcul avec son entrée : le produit racine d'un calcul, ou un exemplaire.

**article commandé** : une entrée de `items` d'une commande : une entrée de calcul et le résultat calculé pour elle (partie 2 §2).

**position** : une des places nommées qu'un composant représente quand il porte `positions` (partie 1 §6) : les quatre côtés d'une pergola, par exemple. Chaque position donne un composant, et les exemplaires qu'on y place sont des exemplaires ordinaires.

**portée** : les noms qu'une expression peut lire dans un article : ses propriétés, ses valeurs calculées, ses constantes, `quantity`, `position` et `index` (partie 1 §8.4).

**table** : des données lues par les expressions : une grille ou une table de rangées (partie 1 §7).

**expression** : une formule du langage de la partie 1 §8.

**règle** : une condition qui, quand elle est vraie, donne un message qui interdit, avertit ou informe (partie 1 §10).

**ligne de prix** : un montant produit par le calcul, avec son code remise (partie 1 §9).

**code remise** : la catégorie d'une ligne de prix, à laquelle sont rattachées les conditions d'un revendeur.

**conditions du revendeur** : les remises et les coefficients convenus entre un fournisseur et un revendeur ; elles ne font pas partie d'un tarif (partie 1 §13).

**couche de conditions** : l'un de plusieurs documents de conditions appliqués ensemble en cascade, détenu par le fournisseur, par un programme (une centrale d'achat) ou par le revendeur lui-même : leurs remises s'enchaînent et leurs restrictions s'additionnent (partie 1 §13.4).

**restriction** : un produit, une gamme, une option ou une valeur que les conditions du revendeur retirent de ce qu'un revendeur peut chiffrer, caché, grisé avec une raison ou signalé ; décidé par le fournisseur, par le programme ou par le revendeur lui-même (partie 1 §13.3).

**accord particulier** : un document dans lequel un fournisseur accorde des avantages sur le prix d'achat (une promotion sur une gamme, un prix net négocié, un franco), pour une période et pour certains revendeurs, groupes, marchés ou un code ; il ne fait pas partie d'un tarif (partie 1 §13.1).

**étape** : `quote` ou `order` : le calcul est fait pour chiffrer, ou pour fabriquer (partie 1 §5.6).

**entrée** : ce que l'utilisateur a explicitement choisi ou saisi, donné à un calcul (partie 1 §11.1).

**résultat**, **article configuré** : ce que rend un calcul pour un article (partie 1 §12).

**cas de conformité** : une entrée avec le résultat attendu pour elle (partie 1 §14).

**balise de locale** : une langue, ou une langue telle qu'employée dans un pays, écrite `fr`, `fr-BE`, `zh-Hant-TW` (partie 1 §2.7).

**marché** : un pays (un code ISO 3166-1 alpha-2) où des produits se vendent, qui porte les règles de ce pays (partie 1 §3.1).

**catalogue** : un fichier des textes d'une locale, tenu hors du document de tarif (partie 1 §2.8).

**commande** : des articles configurés envoyés par un revendeur à un fournisseur (partie 2).

**accusé de réception** : la réponse du fournisseur à une commande (partie 2).

**date de commande au fournisseur** : la date à laquelle le fournisseur enregistre une commande (partie 2 §3). La version d'un tarif qui s'applique à une commande est celle qui est valide à cette date (partie 1 §3).

**lecteur** : un programme qui calcule des tarifs.

**valideur** : un programme qui décide si un tarif est valide (partie 1 §15).

**convertisseur** : un programme ou une méthode qui produit un tarif à partir d'une autre description. Les convertisseurs sont hors de cette spécification.

**profil** : le vocabulaire commun d'un type de produit : ses éléments, ses composants, ses codes de sens.

**code de sens** : un code qui dit ce qu'est une propriété, une valeur ou un composant, quel que soit le nom que lui donne le fournisseur.

**identifiant**, **clé**, **identifiant de valeur** : les trois sortes de noms (partie 1 §2.1).

**module** : une partie facultative d'un paquet, avec son propre dossier et sa propre conformité (§4.5). La partie 3 est le module `print` la partie 4 le module `factory` et la partie 5 le module `edition`.

**module d'impression**, **moteur de rendu d'impression**, **modèle d'impression**, **gabarit**, **balise**, **marque de montant** : partie 3 §1.3.

**module d'usine**, **bon de commande**, **plan de remplissage**, **planificateur d'usine**, **moteur de rendu d'usine** : partie 4. Le module est le dossier `factory/` d'un paquet ; le planificateur transforme une commande en plan ; le moteur de rendu transforme un plan en HTML et en bons PDF.

**édition**, **fichier de paramètres du revendeur**, **marque**, **signature**, **marque blanche**, **document neutre**, **réseau**, **paquet donné**, **moteur d'édition** : partie 5 §1.3.

---

## 4. Conformité

### 4.1 Documents

| Classe | Est conforme quand |
|---|---|
| **Document de tarif** | il respecte son schéma et les règles 1 à 9 et 11 de la partie 1 §15 |
| **Paquet** | son organisation et son manifeste suivent la partie 1 §1.1, son document de tarif est conforme, et chaque cas de ses fichiers de conformité passe (règle 10) |
| **Résultat** | il est ce que donne la partie 1 §11 pour une entrée et un tarif conforme |
| **Fichier de conformité**, **document de conditions**, **document d'accord** | ils suivent la partie 1 §14, §13, §13.1 et leurs schémas |
| **Commande**, **accusé de réception** | ils suivent la partie 2 et leurs schémas ; pour une commande, le contrôle de la partie 2 §4 l'accepte |
| **Module d'impression** | le dossier `print/` d'un paquet suit la partie 3 §2 à §4, ses documents correspondent à leurs schémas, et les règles P1 à P9 de la partie 3 §15 tiennent |
| **Document imprimé** | il est fait par un moteur de rendu d'impression et passe le contrôle de la partie 3 §13 |
| **Module d'usine** | le dossier `factory/` d'un paquet suit la partie 4, ses documents correspondent à leurs schémas, et les règles F1 à F14 de la partie 4 tiennent |
| **Plan de remplissage** | il est ce que la partie 4 donne pour une commande et un paquet, et il passe le contrôle de la partie 4 |
| **Édition**, **fichier de paramètres du revendeur** | ils correspondent à leurs schémas et suivent la partie 5 §3 à §6 |
| **Paquet donné** | c'est un paquet conforme qui suit la partie 5 §8 |

### 4.2 Programmes

| Classe | Est conforme quand |
|---|---|
| **Valideur** | il déclare valide tout document de tarif conforme, et invalide tout autre |
| **Lecteur, niveau 1 (chiffrage)** | il refuse les tarifs invalides ; pour tout tarif conforme et toute entrée, il rend le résultat de la partie 1 §11 et §12 ; il passe tous les cas de `examples/` et de `conformance/` ; quand il applique les conditions du revendeur, il suit la partie 1 §13, applique leurs restrictions (§13.3) et applique plusieurs documents comme des couches en cascade (§13.4), et quand il applique des accords particuliers, la partie 1 §13.1. Il lit un paquet donné sous forme de dossier et un document de tarif seul ; la lecture de la forme ZIP (`.oqf`) est facultative |
| **Lecteur, niveau 2 (commande)** | niveau 1, et il écrit des commandes conformes et contrôle les commandes comme dans la partie 2 §4 |
| **Moteur de rendu d'impression** | il met en œuvre la partie 3 et l'annexe A, demande chaque montant à un lecteur de niveau 1, marque chaque montant (partie 3 §7.2) et offre le contrôle de la partie 3 §13 |
| **Planificateur d'usine** | il met en œuvre la planification de la partie 4 (commande vers plan) et le contrôle d'un plan ; il n'a besoin d'aucune bibliothèque PDF et PEUT s'exécuter dans un navigateur |
| **Moteur de rendu d'usine** | il met en œuvre le rendu de la partie 4 (plan vers HTML et vers bons PDF à vrais champs) et le contrôle complet de la partie 4 ; il n'affiche aucun montant (partie 4) |
| **Moteur d'édition** | c'est un moteur de rendu d'impression qui met en œuvre la partie 5, et les règles E1 à E12 tiennent pour ce qu'il écrit |

Un lecteur qui ignore les dossiers `print/`, `factory/` et `edition/` d'un paquet est conforme : les parties 3, 4 et 5 sont des modules (§4.5). Un lecteur est libre pour tout ce que cette spécification ne définit pas : la façon de montrer les choix, leur ordre, les images, en deux ou en trois dimensions.

### 4.3 Déclarations

Une déclaration de conformité donne la version de la spécification, la classe et, pour un lecteur, le niveau : « lecteur OpenQuote Format 0.4 conforme, niveau 2 », « moteur de rendu d'impression OpenQuote Format 0.4 conforme », « planificateur d'usine OpenQuote Format 0.4 conforme », « moteur de rendu d'usine OpenQuote Format 0.4 conforme » ou « moteur d'édition OpenQuote Format 0.4 conforme ». Tant que la spécification est un brouillon de travail, une déclaration nomme aussi le brouillon sur lequel elle a été faite, et ne vaut que pour ce brouillon.

### 4.4 Extensions

Un document PEUT porter des membres dont le nom commence par `x-`. Un lecteur DOIT ignorer les membres d'extension qu'il ne connaît pas : il ne les vérifie pas et ne les calcule pas. Une extension NE DOIT PAS changer le résultat d'un calcul. Un document qui a besoin d'une extension pour être calculé correctement n'est pas conforme. Une exception : un membre `print`, ou un membre dont le nom commence par `x-print`, à la racine d'un document de tarif n'est pas ignoré ; il rend le document invalide (partie 3, règle P4).

Cela vaut pour tout objet JSON que cette spécification définit avec une liste fixe de membres, y compris les formes de prix, les axes et les colonnes de table, les candidates de défaut, les combinaisons et les nœuds de la forme JSON des expressions (partie 1 §8.7). Cela ne vaut pas pour un objet dont les membres sont des noms choisis par l'auteur (`products`, `blocks`, `tables`, `constants`, `measures`, `data`, `bind`, `visual`, les `values` et les `components` d'une entrée, les `properties` et les `components` d'un résultat attendu, les `codes` des conditions du revendeur, les `tables` d'un accord) ni pour les langues d'un libellé ou d'un texte de description, ni pour les variantes d'une description : un nom y est un identifiant, une clé ou une balise de langue, jamais une extension.

### 4.5 Modules facultatifs

Le noyau est la partie 1. Toute autre partie est un **module** : un programme peut n'en mettre aucun, un ou plusieurs en œuvre, et un paquet peut porter les fichiers d'aucun, d'un ou de plusieurs.

| Module | Partie | Dossier d'un paquet | Nom dans `modules` |
|---|---|---|---|
| commande | 2 | aucun (les commandes sont des documents séparés) | aucun |
| impression | 3 | `print/` | `print` |
| usine | 4 | `factory/` | `factory` |
| édition | 5 | `edition/` | `edition` |

Règles :

1. Un lecteur de niveau 1 qui ignore un module reste conforme. Un module NE DOIT PAS changer le résultat d'une évaluation (partie 1 §11).
2. Le membre `modules` du manifeste d'un paquet liste les modules dont il porte le dossier (partie 1 §1.1). Un paquet qui porte `print/` DOIT lister `print`, un paquet qui porte `factory/` DOIT lister `factory`, et un paquet qui porte `edition/` DOIT lister `edition`. Un lecteur ignore un nom de module qu'il ne connaît pas.
3. Les fichiers d'un module sont des fichiers du paquet : ils sont dans `files` avec leurs empreintes (partie 1 §1.1).
4. Le module `factory` et le dossier `factory/` sont définis par la partie 4. La partie 4 réserve aussi quelques noms sans les définir (par exemple `group`, `send`, `writers`, et le rôle de script `item`) : un paquet NE DOIT PAS employer un nom réservé pour autre chose.
5. Un document de tarif ne porte rien pour aucun module (partie 3 §1.2). `supplier.whiteLabel` (partie 1 §3) n'est pas une exception : c'est un droit que le fournisseur donne, quel que soit le programme qui s'en sert.

---

## 5. Versions

La version de la spécification s'écrit `majeure.mineure` dans le membre `oqf` de chaque document.

- Un changement de version **mineure** ne fait qu'ajouter : un tarif conforme à `1.2` est conforme à `1.3`.
- Un changement de version **majeure** peut casser la compatibilité.
- Avant `1.0`, toute version peut casser la compatibilité. La `0.2` a été faite pour être un sur-ensemble de la `0.1` (§7), la `0.3` un sur-ensemble de la `0.2`, et la `0.4` de la `0.3` : tout document `0.3` est valide en `0.4` une fois son membre `oqf` changé (§6), mais cela n'est pas promis pour les versions suivantes.

Un lecteur indique les versions qu'il accepte et DOIT refuser un document dont il n'accepte pas la version. Un lecteur de la 0.4 accepte `0.1`, `0.2`, `0.3` et `0.4` pour chaque document qu'il lit (tarif, manifeste de paquet, conditions du revendeur, accord particulier, catalogue de traduction, commande) et refuse toute autre version, `0.5` comprise. L'édition et le fichier de paramètres du revendeur commencent à la `0.4`. Les documents lus ensemble n'ont pas à être de la même version.

---

## 6. Changements depuis la 0.3

La 0.4 est la 0.3 plus un module facultatif, la partie 5 (édition du revendeur). Rien dans les parties 1 à 4 ne change, sauf ce qui est listé ici (et les nouvelles lignes des §1 à §4 de cette partie). Un programme de la 0.3 refuse un document marqué `"oqf": "0.4"`. La liste complète est dans [changes-0.3-0.4.fr.md](changes-0.3-0.4.fr.md).

- **Ajouté** : la partie 5 (édition du revendeur) : le module `edition` et son dossier `edition/`, l'édition, le fichier de paramètres du revendeur, le moteur d'édition, et les règles E1 à E12.
- **Ajouté** (partie 1 §3, §13) : le membre facultatif `whiteLabel` de `supplier` dans un tarif, et des conditions du revendeur de la couche `supplier` (partie 5 §5.2).
- **Ajouté** (partie 3 §4.1) : les membres facultatifs `options`, `optionGroups` et `presets` des réglages d'un modèle d'impression (partie 5 §7) ; les variables qu'un gabarit reçoit d'une édition (partie 3 §5.5).
- **Changé** : §4.5 et partie 1 §1.1 : `edition` est un module comme `print` et `factory`.
- **Changé** : chemins et chaînes de version : la spécification est dans `spec/0.4/`, la partie 1 est `oqf-0.4.fr.md`, les schémas sont dans `schemas/0.4/` et acceptent `"oqf": "0.1"`, `"0.2"`, `"0.3"` et `"0.4"`. Les suites de conformité de la 0.1, de la 0.2 et de la 0.3 restent à leur place et valent toujours, sauf les quatre cas de la 0.3 qui refusent la version `0.4` comme inconnue (listés dans `conformance/0.4/README.md`) ; `conformance/0.4/` ajoute les cas de la partie 5.
- **Inchangé** : les expressions, le calcul et ses montants, la commande, le module d'usine, les accords particuliers et les cas de conformité. Aucun prix ne change.

---

## 7. Changements antérieurs (0.1 vers 0.3)

**De la 0.2 à la 0.3.** La 0.3 est la 0.2 plus un module facultatif, la partie 4 (usine), et les corrections ci-dessous. Rien dans les parties 1, 2 et 3 ne change, sauf ce qui est listé ici (et les nouvelles lignes des §1 à §4 de cette partie). Un programme de la 0.2 refuse un document marqué `"oqf": "0.3"`. La liste complète, avec les nouveaux membres et documents, est dans [changes-0.2-0.3.fr.md](../../0.3/fr/changes-0.2-0.3.fr.md).

- **Ajouté** : la partie 4 (usine) : le module `factory`, son dossier `factory/`, le plan de remplissage, le planificateur d'usine et le moteur de rendu d'usine, et les règles F1 à F14.
- **Ajouté** : les classes du §4.1 (module d'usine, plan de remplissage) et du §4.2 (planificateur d'usine, moteur de rendu d'usine).
- **Changé** : §4.5 et partie 1 §1.1 : `factory` n'est plus réservé pour une version ultérieure, il est défini par la partie 4. La note `0.3-factory.md` de la 0.2 est remplacée par la partie 4 et ne fait pas partie de la 0.3.
- **Réservé** : dans le manifeste du module d'usine, les noms que la partie 4 garde sans les définir : `group`, `send`, `writers` et le rôle de script `item`.
- **Changé** : chemins et identifiants : la spécification est dans `spec/0.3/`, la partie 1 est `oqf-0.3.fr.md`, les schémas sont dans `schemas/0.3/`, et les suites de conformité des modules sont dans `conformance/0.3/`.
- **Changé** : les chaînes de version. Les schémas de la 0.3 acceptent `"oqf": "0.1"`, `"oqf": "0.2"` et `"oqf": "0.3"`.
- **Corrigé** (partie 1) : les règles de sécurité d'un paquet (§8 de cette partie, partie 1 §1.1) : un fichier non listé fait refuser un paquet de la 0.3 et les liens symboliques sont refusés ; les bornes d'une remise et d'un coefficient des conditions du revendeur (partie 1 §13) ; le contrôle de `modules` pour la 0.3 (partie 1 §1.1) ; le schéma d'un résultat chiffré (`priced-result.schema.json`) ; le membre `currency` d'un résultat et d'un accord.
- **Corrigé** (partie 2) : ce qu'est le `result` d'une commande et comment un revendeur qui a des restrictions l'écrit ; aucun membre des prix du revendeur dans un résultat ; aucun composant ni exemplaire en trop ; `taxCategory` comparé ; les membres `tariff.contentSha256` et `tariff.currency` ; le panier d'un accusé de réception.
- **Corrigé** (partie 3) : un script est permis dans une page, et le moteur de rendu coupe le réseau et ne lit aucun fichier hors du dossier du document pendant qu'il rend, une demande bloquée faisant échouer le contrôle et enfreignant la règle P2 (§2.3) ; un modèle d'impression garde `tariff.version` quand ce qui calcule est le même (§2.2) ; un tarif qui n'est pas en `EUR` est refusé (§7.7, règle P7) ; la règle P7 couvre aussi `target.sha256`, l'empreinte de `tariff.json` ; une page sans script n'a pas de `window.oqfReady` à poser (§10).
- **Corrigé** (partie 4, depuis son premier brouillon) : la coupure du réseau pendant qu'un bon est rendu (§2.3), et les autres corrections de [changes-0.2-0.3.fr.md](../../0.3/fr/changes-0.2-0.3.fr.md) §7.
- **Inchangé** : les expressions, le calcul et ses montants, les accords particuliers (sauf `currency`) et les cas de conformité. Aucun prix ne change.

**De la 0.1 à la 0.2.** La 0.2 est la 0.1 plus un module facultatif. Rien dans les parties 0, 1 et 2 ne change, sauf ce qui est listé ici (et les nouvelles lignes des §1 à §4 de cette partie) ; un programme qui met en œuvre la 0.1 et ignore `print/` met en œuvre la 0.2.

- **Changé** : la partie 2 (commande et accusé de réception) devient un module facultatif (§4.5). Son texte est inchangé ; ce qui change, c'est qu'un lecteur de niveau 1 n'a pas à la mettre en œuvre, et qu'un lecteur de niveau 2 le fait.
- **Changé** : partie 1 §1.1 (paquet) : l'arborescence liste `print/`, le manifeste a le membre `modules`, et les fichiers d'un module sont listés dans `files` avec leurs empreintes comme tout autre fichier du paquet.
- **Changé** : chemins et identifiants : la spécification est dans `spec/0.2/`, la partie 1 est `oqf-0.2.fr.md`, les schémas sont dans `schemas/0.2/` avec la base de `$id` de ce dossier, et les renvois à `spec/0.1/`, `schemas/0.1/` et `oqf-0.1.md` suivent. La suite de conformité reste dans `conformance/0.1/`.
- **Ajouté** : la partie 3 (impression) et l'annexe A (référence des fonctions), avec leurs schémas `print-manifest.schema.json`, `print-settings.schema.json` et `functions.schema.json`.
- **Ajouté** : le membre `modules` du manifeste du paquet (partie 1 §1.1) et le §4.5 de cette partie (modules facultatifs, classes de conformité du module d'impression et du moteur de rendu).
- **Ajouté** : le dossier `print/` dans l'arborescence d'un paquet (partie 1 §1.1), la règle que ses fichiers ont leur empreinte dans `files`, et la règle P4 (un tarif ne porte rien pour l'impression).
- **Réservé** : le nom de module `factory` et le dossier `factory/` (partie 4, annoncée pour la 0.3).
- **Versions indépendantes** : la version du manifeste d'un paquet et celle de son tarif sont indépendantes. Un manifeste de la 0.2 (avec `modules`) PEUT accompagner un tarif dont `oqf` vaut `"0.1"`, et un lecteur de la 0.2 lit un tarif de la 0.1 (les schémas de la 0.2 acceptent les deux).
- **Changé** : les chaînes de version. Les schémas de la 0.2 acceptent `"oqf": "0.1"` et `"oqf": "0.2"`.
- **Inchangé** : le document de tarif, les expressions, le calcul, les résultats, les conditions du revendeur, les accords particuliers, les cas de conformité, la commande et l'accusé de réception.

---

## 8. Sécurité

Un paquet est une **donnée non sûre** : celui qui l'ouvre ne l'a pas écrit, et il a pu être modifié en route. Un programme qui lit un paquet, un document de conditions, un accord, une commande ou un accusé de réception applique les règles suivantes.

1. **Pas de réseau.** Rien dans un paquet ne fait qu'un programme se connecte à quoi que ce soit. Un document fait à partir d'un paquet ne charge rien hors de lui (partie 3, partie 4).
2. **Scripts.** Un script d'un paquet s'exécute soit dans un bac à sable qui ne lui donne que ce que son module déclare (partie 4 §7), soit dans un moteur de rendu qui n'a pas de réseau et ne lit aucun fichier hors du dossier du document (partie 3). Un programme qui ne peut pas le faire refuse de l'exécuter.
3. **Chemins.** Un chemin écrit dans un paquet (dans `include`, `files`, `media`, un module ou une archive) est relatif, utilise `/`, n'a aucun segment `..`, aucun `\` ni lettre de lecteur, et ne commence pas par `/`. Un paquet n'a pas de lien symbolique. Un lecteur DOIT rejeter un paquet qui enfreint l'une de ces règles.
4. **Archive.** Une archive ZIP n'a pas deux entrées de même chemin. Un lecteur annonce ses limites et DEVRAIT accepter au moins 10 000 fichiers, 200 Mo une fois décompressés et une profondeur de 100 niveaux (dossiers imbriqués, valeurs JSON imbriquées, expressions imbriquées).
5. **JSON.** Un objet n'a pas deux membres du même nom (RFC 7493) : un lecteur DOIT refuser un tel document plutôt que de garder l'une des valeurs, car deux programmes pourraient en garder des différentes.
6. **Limites.** Un dépassement de limite est une erreur claire qui la nomme, jamais un arrêt brutal, un blocage ou un résultat partiel.
7. **Commandes.** Une commande contient des données personnelles : noms, contacts, une adresse de livraison, une référence de chantier et du texte libre, qui peuvent nommer un client final. Elle est envoyée au fournisseur qu'elle nomme et à personne d'autre ; un programme ne l'ajoute pas à un document ou à un service que l'utilisateur n'a pas demandé. Une commande ne porte aucun des prix d'achat ou de vente du revendeur par article (partie 2 §2).
