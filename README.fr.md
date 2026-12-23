# OpenQuote Format

> English: [README.md](README.md)

> État : la version courante est le **brouillon de travail 0.2** ; le dernier brouillon est la **0.4**. Rien n'est définitif. Nom court : **OQF**.

Un format ouvert pour décrire des **produits configurables et leurs prix** : ce qu'on peut choisir, ce qui est réalisable, ce que ça coûte.
Le fournisseur publie son tarif une fois ; chaque programme (outil de devis, configurateur, boutique en ligne, visionneuse 3D) le lit, calcule **le même prix au centime**, l'affiche à sa façon et transmet la commande sans ressaisie.

Le format a été conçu pour les **produits sur mesure** : fenêtres, portes, volets, stores, pergolas, portails, portes de garage. Ces produits ont plusieurs dimensions, des options qui dépendent les unes des autres ou qui s'excluent, et un prix calculé à partir de tout cela. Rien dans le format ne leur est propre : il peut donc décrire d'autres produits configurables. D'autres formats échangent des produits et leurs prix, et certains savent chiffrer un produit configuré : le [comparatif](https://openquoteformat.org/fr/guides/comparison/) dit lequel convient à quel besoin.

## Ce que contient un tarif

| Brique | Rôle |
|---|---|
| Produit | Ce qu'on configure et qu'on chiffre |
| Bloc | Ce que plusieurs produits ont en commun, écrit une seule fois |
| Propriété | Ce que l'utilisateur choisit ou saisit : un choix, un nombre, oui/non, un texte |
| Valeur | Un choix d'une liste, avec son prix éventuel |
| Composant | Une place pour **un autre produit** (un produit dans un produit, sans limite de profondeur) |
| Table | Une grille de prix à une ou plusieurs dimensions, ou une table de données |
| Règle | Interdit, avertit ou informe, avec un message ; une table de combinaisons dit quelles options s'excluent |
| Ligne de prix | Un montant avec son code remise |

## Les dépôts du projet

| Dépôt | Contenu |
|---|---|
| **spec** (celui-ci) | La spécification, les schémas JSON, les exemples, la suite de conformité, les profils, les guides |
| [tools](https://github.com/openquoteformat/tools) | Le lecteur de référence et la commande `oqf` (valider, calculer, tester, commande, verdict, banc de prix), et le visualiseur local `oqf-view`. JavaScript, sans dépendance |
| [agent-kit](https://github.com/openquoteformat/agent-kit) | Un kit qui permet à un agent d'IA de convertir le tarif d'un fournisseur (PDF, tableurs) en paquet OQF et d'en prouver le résultat |
| [render-3d](https://github.com/openquoteformat/render-3d) | Aperçus 3D de fenêtres, portes, volets, stores, pergolas et portails à partir d'un article configuré |
| [openquoteformat.github.io](https://github.com/openquoteformat/openquoteformat.github.io) | Le site [openquoteformat.org](https://openquoteformat.org/fr/) |

Récupérer `spec`, `tools` et `agent-kit` côte à côte : les outils et le kit lisent la suite de conformité, les exemples et le vocabulaire de ce dépôt.

## Contenu de ce dépôt

| Chemin | Contenu |
|---|---|
| [spec/0.4/](spec/0.4/fr/) | **Le brouillon de la 0.4** (la 0.3 plus la partie 5 facultative, Édition du revendeur), normatif en anglais, avec un miroir français ([fr/](spec/0.4/fr/)) : [5 Édition du revendeur](spec/0.4/fr/part-5-edition.fr.md), [changements depuis la 0.3](spec/0.4/fr/changes-0.3-0.4.fr.md) |
| [spec/0.3/](spec/0.3/fr/README.fr.md) | **Le brouillon de la 0.3** (la 0.2 plus la partie 4 facultative, Usine), normatif en anglais, avec un miroir français ([fr/](spec/0.3/fr/)) : [0 Fondations](spec/0.3/fr/part-0-foundations.fr.md), [1 Base](spec/0.3/fr/oqf-0.3.fr.md), [2 Commande](spec/0.3/fr/part-2-order.fr.md), [3 Impression](spec/0.3/fr/part-3-print.fr.md), [4 Usine](spec/0.3/fr/part-4-factory.fr.md), [changements depuis la 0.2](spec/0.3/fr/changes-0.2-0.3.fr.md). [spec/0.2/](spec/0.2/fr/README.fr.md), ci-dessous, est conservé inchangé |
| [spec/0.2/](spec/0.2/fr/README.fr.md) | **La spécification**, normative en anglais, avec un miroir français ([fr/](spec/0.2/fr/)) : [0 Fondations](spec/0.2/fr/part-0-foundations.fr.md), [1 Base](spec/0.2/fr/oqf-0.2.fr.md), [2 Commande](spec/0.2/fr/part-2-order.fr.md), [3 Impression](spec/0.2/fr/part-3-print.fr.md) (facultative), [annexe A : référence des fonctions](spec/0.2/fr/annex-a-functions.fr.md) ; la partie 4, Usine, est arrivée avec la 0.3. Le texte anglais fait foi |
| [spec/0.1/](spec/0.1/) | Le brouillon précédent, inchangé, avec ses notes de conception ([spec/0.1/en/notes/](spec/0.1/en/notes/), non normatives) |
| [schemas/](schemas/) | Schémas JSON (draft 2020-12) des documents, un dossier par version : [0.4](schemas/0.4/) (avec les modules impression, usine et édition), [0.3](schemas/0.3/), [0.2](schemas/0.2/), [0.1](schemas/0.1/) |
| [print/](print/) | Le catalogue des fonctions des gabarits d'impression (`functions.json`, CC0) et les modèles de départ, un dossier par version, dont l'annexe A est générée par [guides/tools/make-function-reference.mjs](guides/tools/make-function-reference.mjs) |
| [examples/](examples/) | Tarifs complets avec des cas de conformité dont les résultats attendus ont été calculés à la main |
| [conformance/](conformance/) | Suite de conformité : des tarifs qu'un lecteur doit accepter et calculer, des tarifs qu'un valideur doit refuser ([0.1](conformance/0.1/README.fr.md)), et les cas de chaque version suivante ([0.2](conformance/0.2/), [0.3](conformance/0.3/), [0.4](conformance/0.4/)) |
| [profiles/](profiles/README.fr.md) | Vocabulaire commun par type de produit (pergola, store, volet roulant, fenêtre…) |
| [guides/](guides/README.fr.md) | Écrire un tarif, convertir un tarif existant, se faire aider par une IA ; [le résumé pour un modèle d'IA](guides/ai-brief.fr.md), court et vérifié, à donner à un modèle |

## Essayer

Avec le dépôt `tools` à côté de celui-ci :

```bash
node ../tools/reader/bin/oqf.js validate examples/pergola/tariff.json
node ../tools/reader/bin/oqf.js test examples/pergola/tariff.json examples/pergola/cases.json
node ../tools/reader/bin/oqf.js order examples/pergola/tariff.json examples/pergola/order.json
node ../tools/reader/bin/oqf.js bench examples/pergola/tariff.json examples/pergola/cases.json
node ../tools/viewer/bin/oqf-view.js examples/pergola/tariff.json     # puis ouvrir l'adresse affichée
```

## Contrôles

```bash
(cd ../tools/reader && node --test)                  # tests du lecteur, suite de conformité, exemples
node guides/tools/check-ai-brief.mjs                 # chaque exemple JSON du résumé pour l'IA
(cd schemas/0.4 && npm install --no-save ajv@8 && node check.mjs)   # schémas contre les exemples et les fixtures (chaque version a son contrôle)
```

## Exemples

| Exemple | Ce qu'il montre |
|---|---|
| [roller-shutter](examples/roller-shutter/) | Un bloc partagé par deux produits, des options chiffrées, des défauts conditionnels, une liste de coloris tirée d'une table, des prix au m² et en pourcentage, deux options qui s'excluent, une propriété de l'étape `order`, un frais revendeur |
| [pergola](examples/pergola/) | **Des produits dans un produit** : des stores de côté posés par l'utilisateur, un store de façade apporté par une option ; le même store se vend aussi seul |
| [window](examples/window/) | Une fenêtre à la française avec un volet roulant comme composant (le `visual` du volet a `mount: "top"`), un visuel pour les moteurs de rendu 3D, le poids et l'éco-contribution par éco-organisme |
| [entrance-door](examples/entrance-door/) | Une porte d'entrée : modèle de panneau, main et sens d'ouverture, couleurs, un visuel, le poids et l'éco-contribution par éco-organisme |
| [showcase](examples/showcase/) | Un paquet vitrine avec un produit simple et un produit complet pour chaque famille de produits (24 produits, 93 cas), en anglais et en français dans le même fichier |
| [bicycle](examples/bicycle/) | Un autre métier, **trois niveaux** (vélo → roue → pneu), plusieurs exemplaires dans un composant, une règle qui lit deux niveaux plus haut |
| [dealer-edition](examples/dealer-edition/) | **Les documents d'un revendeur** (brouillon 0.4) : le tarif vitrine imprimé trois fois, signé par le fournisseur, par les deux, puis par le revendeur seul |

Tous les exemples : [examples/README.fr.md](examples/README.fr.md).

## Principes

1. **Le même résultat partout.** Le calcul est une fonction pure, en arithmétique décimale, vérifiée par des cas de conformité livrés avec chaque tarif.
2. **Rien en silence.** Aucune valeur n'est choisie, corrigée ou chiffrée à zéro sans que le tarif le dise.
3. **Le tarif décrit, le programme affiche.** Aucune mise en page d'écran dans le format.
4. **Les conditions du revendeur restent dehors.** Remises et coefficients s'appliquent ligne par ligne, par code remise. Les accords particuliers du fournisseur (promotions, prix nets, franco), qui agissent sur le prix d'achat seulement, aussi.
5. **Conçu à partir du métier**, pas à partir d'un format propriétaire existant.
6. **Une version publiée ne change jamais.** Une correction est une nouvelle version.

## Licences

| Partie | Licence |
|---|---|
| Texte de la spécification (`spec/`, `guides/`, `profiles/` y compris le vocabulaire, les README) | [CC BY 4.0](LICENSE) |
| `schemas/`, `examples/`, `conformance/` | [CC0 1.0](schemas/LICENSE) (un fichier `LICENSE` dans chacun des trois dossiers) |

Le texte peut être partagé et adapté avec attribution ; les schémas, les exemples et les fixtures de conformité sont dans le domaine public, et peuvent donc être copiés dans n'importe quel produit sans condition.

## Promesse de mise en œuvre

Chacun peut mettre en œuvre la spécification (lecteurs, rédacteurs, convertisseurs ; code fermé ou ouvert) gratuitement, et le mainteneur ne fera valoir aucun droit contre les mises en œuvre conformes. Le nom « OpenQuote Format » et tout label de conformité « OQF » restent contrôlés par le mainteneur : employer le nom pour décrire une compatibilité, non pour laisser croire à une approbation. Voir [PATENTS.md](PATENTS.md). Contributions : [CONTRIBUTING.md](CONTRIBUTING.md) (`Signed-off-by` et licence de contributeur).

Pour les agents d'IA qui codent : lire [AGENTS.md](AGENTS.md).
