# OpenQuote Format 0.3 : changements depuis la 0.2 (brouillon de travail)

Statut : **brouillon de travail 0.3**. Ce fichier est informatif ; la partie 0 §6 est la liste normative. C'est le miroir français de [changes-0.2-0.3.md](../en/changes-0.2-0.3.md), qui fait foi.

Sommaire : 1 Résumé · 2 Ajouté · 3 Changé · 4 Réservé · 5 Inchangé · 6 Pour les développeurs

---

## 1. Résumé

La 0.3 est la 0.2 plus un module facultatif, la **partie 4 (usine)** : les bons de commande fournisseur dont un atelier a besoin à côté de la commande du revendeur, remplis à partir d'une commande et d'un paquet. Un programme qui met en œuvre la 0.2 et ignore `factory/` met en œuvre la 0.3. Aucun tarif, aucun résultat et aucun prix ne change.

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

Le document de tarif, les expressions, le calcul, le résultat, les conditions du revendeur, les accords particuliers, les cas de conformité, la commande et l'accusé de réception (parties 1 et 2), et le module d'impression (partie 3). Un module ne change jamais le résultat d'un calcul (partie 0 §4.5, règle 1), et un bon ne porte aucun prix.

## 6. Pour les développeurs

- Un lecteur de niveau 1 ou 2 qui ignore `factory/` reste conforme.
- Un moteur de rendu d'impression de la 0.2 lit un paquet de la 0.3 comme il lisait un paquet de la 0.2 ; il ignore `factory/`.
- Les textes qui citent le numéro de version (le membre `oqf` des exemples, les chemins) sont passés de la 0.2 à la 0.3 sans autre changement dans les parties 1, 2 et 3.
