# OpenQuote Format 0.1 : partie 0, les fondations (brouillon de travail)

Statut : **brouillon de travail 0.1**. Ce fichier est la **traduction française** du texte normatif anglais [part-0-foundations.md](part-0-foundations.md). En cas de différence, le texte anglais fait foi.

Cette partie donne ce sur quoi les autres s'appuient : les documents auxquels elles renvoient, le sens des mots qu'elles emploient, et ce que veut dire « être conforme ».

Sommaire : 1 Parties · 2 Références normatives · 3 Termes et définitions · 4 Conformité · 5 Versions

---

## 1. Parties

| Partie | Fichier | Contenu |
|---|---|---|
| 0 | `part-0-foundations.fr.md` | Références, termes, conformité (ce fichier) |
| 1 | `oqf-0.1.fr.md` | Base : document de tarif, expressions, calcul, résultat, conditions du revendeur, leurs couches et leurs restrictions, accords particuliers, cas de conformité |
| 2 | `part-2-order.fr.md` | Commande et accusé de réception |

Les profils (`profiles/`), les guides (`guides/`) et les notes de conception (`spec/0.1/en/notes/`) ne sont pas normatifs.

---

## 2. Références normatives

| Référence | Sert à |
|---|---|
| RFC 2119, *Key words for use in RFCs to Indicate Requirement Levels* | DOIT, NE DOIT PAS, DEVRAIT, PEUT |
| RFC 8259, *The JavaScript Object Notation (JSON) Data Interchange Format* | tous les documents |
| RFC 3629, *UTF-8, a transformation format of ISO 10646* | l'encodage de tous les documents |
| JSON Schema, draft 2020-12 | les schémas de `schemas/0.1/` |
| Le standard Unicode | points de code, ordre des textes, correspondance simple de casse |
| ISO 4217, *Codes pour la représentation des monnaies* | `tariff.currency` |
| ISO 8601-1, dates du calendrier sous la forme `AAAA-MM-JJ` | toutes les dates |
| BCP 47 (RFC 5646), *Tags for Identifying Languages*, restreint comme le dit la partie 1 §2.7 | les balises de langue des libellés, des descriptions et des catalogues |
| RFC 4647, *Matching of Language Tags*, section 3.4 (recherche) | la chaîne de repli d'un texte (partie 1 §2.3) |
| ISO 639-1 (codes de langue à deux lettres ; ISO 639-2/3 lorsqu'une langue n'en a pas) et ISO 15924 (écritures à quatre lettres) | la langue et l'écriture d'une balise de locale |
| Règles de pluriel du CLDR Unicode et ICU MessageFormat (le sous-ensemble de la partie 1 §2.9) | les catégories de pluriel et les libellés de message à arguments |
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

### 4.2 Programmes

| Classe | Est conforme quand |
|---|---|
| **Valideur** | il déclare valide tout document de tarif conforme, et invalide tout autre |
| **Lecteur, niveau 1 (chiffrage)** | il refuse les tarifs invalides ; pour tout tarif conforme et toute entrée, il rend le résultat de la partie 1 §11 et §12 ; il passe tous les cas de `examples/` et de `conformance/` ; quand il applique les conditions du revendeur, il suit la partie 1 §13, applique leurs restrictions (§13.3) et applique plusieurs documents comme des couches en cascade (§13.4), et quand il applique des accords particuliers, la partie 1 §13.1. Il lit un paquet donné sous forme de dossier et un document de tarif seul ; la lecture de la forme ZIP (`.oqf`) est facultative |
| **Lecteur, niveau 2 (commande)** | niveau 1, et il écrit des commandes conformes et contrôle les commandes comme dans la partie 2 §4 |

Un lecteur est libre pour tout ce que cette spécification ne définit pas : la façon de montrer les choix, leur ordre, les images, en deux ou en trois dimensions.

### 4.3 Déclarations

Une déclaration de conformité donne la version de la spécification, la classe et, pour un lecteur, le niveau : « lecteur OpenQuote Format 0.1 conforme, niveau 2 ». Tant que la spécification est un brouillon de travail, une déclaration nomme aussi le brouillon sur lequel elle a été faite, et ne vaut que pour ce brouillon.

### 4.4 Extensions

Un document PEUT porter des membres dont le nom commence par `x-`. Un lecteur DOIT ignorer les membres d'extension qu'il ne connaît pas : il ne les vérifie pas et ne les calcule pas. Une extension NE DOIT PAS changer le résultat d'un calcul. Un document qui a besoin d'une extension pour être calculé correctement n'est pas conforme.

Cela vaut pour tout objet JSON que cette spécification définit avec une liste fixe de membres, y compris les formes de prix, les axes et les colonnes de table, les candidates de défaut, les combinaisons et les nœuds de la forme JSON des expressions (partie 1 §8.7). Cela ne vaut pas pour un objet dont les membres sont des noms choisis par l'auteur (`products`, `blocks`, `tables`, `constants`, `measures`, `data`, `bind`, `visual`, les `values` et les `components` d'une entrée, les `properties` et les `components` d'un résultat attendu, les `codes` des conditions du revendeur, les `tables` d'un accord) ni pour les langues d'un libellé ou d'un texte de description, ni pour les variantes d'une description : un nom y est un identifiant, une clé ou une balise de langue, jamais une extension.

---

## 5. Versions

La version de la spécification s'écrit `majeure.mineure` dans le membre `oqf` de chaque document.

- Un changement de version **mineure** ne fait qu'ajouter : un tarif conforme à `1.2` est conforme à `1.3`.
- Un changement de version **majeure** peut casser la compatibilité.
- Avant `1.0`, toute version peut casser la compatibilité : rien ne promet qu'un document `0.1` soit conforme à `0.2`.

Un lecteur indique les versions qu'il accepte et DOIT refuser un document dont il n'accepte pas la version.
