# OpenQuote Format 0.3 : changements depuis la 0.2 (brouillon de travail)

Statut : **brouillon de travail 0.3**. Ce fichier est informatif ; la partie 0 §6 est la liste normative. C'est le miroir français de [changes-0.2-0.3.md](../en/changes-0.2-0.3.md), qui fait foi.

Sommaire : 1 Résumé · 2 Ajouté · 3 Changé · 4 Réservé · 5 Inchangé · 6 Pour les développeurs · 7 Corrections du brouillon (depuis v0.3.0-draft)

---

## 1. Résumé

La 0.3 est la 0.2 plus un module facultatif, la **partie 4 (usine)** : les bons de commande fournisseur dont un atelier a besoin à côté de la commande du revendeur, remplis à partir d'une commande et d'un paquet. Le brouillon a été corrigé depuis (§7). Aucun prix ne change.

## 2. Ajouté

- **La partie 4 (usine)** : le module `factory`, le dossier `factory/` d'un paquet, le plan de remplissage (le document qui dit ce que chaque bon doit montrer pour une commande), et les règles F1 à F14.
- **Deux classes de programme** (partie 0 §4.2) : le **planificateur d'usine** (commande vers plan, contrôle du plan ; n'a besoin d'aucune bibliothèque PDF, PEUT s'exécuter dans un navigateur) et le **moteur de rendu d'usine** (plan vers HTML et vers bons PDF à vrais champs, contrôle complet).
- **Deux classes de document** (partie 0 §4.1) : le **module d'usine** (le dossier `factory/`) et le **plan de remplissage**.
- Les termes de la partie 0 §3 pour le module, le bon de commande, le plan, le planificateur et le moteur de rendu.
- Les schémas du module d'usine dans `schemas/0.3/` et ses paquets de conformité dans `conformance/0.3/`, et les fonctions de gabarit de la catégorie d'usine dans l'annexe A.

## 3. Changé

- Partie 0 §1 (parties), §4.5 (modules facultatifs) et partie 1 §1.1 (paquet) : `factory` est un module comme `print` ; un paquet qui porte `factory/` DOIT lister `factory`, et un paquet qui liste `factory` DOIT avoir `factory/manifest.json`.
- La note `0.3-factory.md` que la 0.2 portait pour annoncer la partie 4 est **remplacée** par la partie 4 et ne fait pas partie de la 0.3.
- Chemins et chaînes de version : le texte est dans `spec/0.3/`, la partie 1 est `oqf-0.3.fr.md`, les schémas sont dans `schemas/0.3/`, et les schémas acceptent `"oqf": "0.1"`, `"0.2"` et `"0.3"`. La version du manifeste d'un paquet et celle de son tarif restent indépendantes.

## 4. Réservé

- Les noms que la partie 4 garde sans les définir en 0.3, par exemple `group`, `send`, `writers` et le rôle de script `item`. Un paquet NE DOIT PAS les employer pour autre chose.

## 5. Inchangé

Le document de tarif, les expressions, le calcul et ses montants, et les cas de conformité (partie 1). Ce que les corrections du §7 touchent dans les autres documents y est listé. Un module ne change jamais le résultat d'un calcul (partie 0 §4.5, règle 1), et un bon ne porte aucun prix.

## 6. Pour les développeurs

- Un programme de la 0.2 refuse un document marqué `"oqf": "0.3"`. Il ne lit un paquet de la 0.3 que si les documents qu'il lit (le manifeste, le tarif) sont encore marqués `0.2` ou `0.1` ; il ignore alors `factory/`.
- Un lecteur de la 0.3 lit `0.1`, `0.2` et `0.3`, et refuse `0.4`.
- Un lecteur de niveau 1 qui ignore `factory/` reste conforme.

## 7. Corrections du brouillon (depuis v0.3.0-draft)

- **Versions** (partie 0 §5) : un lecteur accepte `0.1`, `0.2` et `0.3` pour tout document, manifeste compris, et refuse toute autre.
- **Commande** (partie 2 §2, §3) : le `result` d'un article commandé est celui du tarif seul ; il ne porte aucun membre ajouté par les conditions du revendeur, les restrictions ou les accords, et le contrôle le refuse. Un revendeur qui a des restrictions écrit dans `input.values` les valeurs qu'elles ont changées avant l'envoi.
- **Contrôle d'une commande** (partie 2 §4) : exactement les mêmes composants et exemplaires ; `taxCategory` comparé sur les lignes d'un article.
- **Commandes en attente chez le fournisseur** (partie 2 §2, §4 ; partie 1 §1.1) : le nouveau membre `tariff.contentSha256`, l'empreinte de `tariff.json` et de ses fichiers inclus, décide quand il est présent. Une `tariff.version` publiée fige ce qui calcule ; les bons, les modèles d'impression, les images et les traductions peuvent changer.
- **Accusé de réception** (partie 2 §5) : `accepted` veut dire que rien ne change, panier compris ; le membre facultatif `basket` donne le panier appliqué.
- **Schémas** (partie 1 §12, §13) : `result.schema.json` est le résultat du tarif seul, sans `restrictions` ni message `restricted` ; `priced-result.schema.json` décrit un résultat avec conditions, restrictions et accords.
- **Conditions du revendeur** (partie 1 §13) : une remise est entre 0 et 100, un coefficient est supérieur à 0.
- **Devise** (partie 1 §12, §13.1 ; partie 2 §2) : le membre facultatif `currency` d'un résultat, du `tariff` d'une commande et d'un accord.
- **Paquet** (partie 1 §1.1) : en 0.3 un fichier non listé fait refuser le paquet ; en 0.1 et 0.2 il n'est jamais lu ; les liens symboliques sont refusés ; `modules` est contrôlé en 0.3 comme en 0.2.
- **Sécurité** (partie 0 §8) : un nouveau chapitre.
- **Impression et réseau** (partie 3 §2.3 ; partie 4 §2.3) : un script est permis dans une page, et le moteur de rendu coupe le réseau et les fichiers hors du dossier du document pendant le rendu ; une demande bloquée fait échouer le contrôle.
- **Monnaie d'une impression** (partie 3 §7.7) : un tarif qui n'est pas en `EUR` est refusé (règle P7).
- **Fabrique** (partie 4) : `target.sha256` est l'empreinte de `tariff.json` ; deux cellules à compléter ne fusionnent que si elles attendent la même chose ; deux programmes donnent des plans égaux dans leur forme comparable, non octet pour octet ; une source `order` lit une liste fermée de chemins ; les scripts et les gabarits reçoivent la commande sans montant ; une zone `check` a une source `check` ; le papier d'un bon est pris membre par membre.
