# Écrire un tarif avec un assistant IA

> Guide, non normatif. English: [ai-assisted-authoring.md](ai-assisted-authoring.md)

Un assistant IA peut lire un tarif papier, un tarif informatique existant, ou les deux, et en tirer un paquet OpenQuote Format. Ce guide dit comment s'y prendre pour que le résultat soit digne de confiance.

Pour donner à un modèle tout le nécessaire en une courte lecture, avec des exemples vérifiés, utilise [le résumé pour un modèle d'IA](ai-brief.fr.md).

Le principe tient en une phrase : **l'assistant propose, la preuve tranche.** Rien de ce que l'assistant écrit n'est accepté parce que cela semble juste. C'est accepté parce que le valideur l'accepte et parce que les cas de conformité donnent les prix attendus.

Pour qu'un agent déroule cette méthode seul, d'un tarif et de ses PDF jusqu'à un verdict, utilisez le [kit de conversion](https://github.com/openquoteformat/agent-kit/blob/main/README.fr.md) : un skill, quelques outils, et `oqf verdict`.

## 1. À quoi sert chaque source

La plupart des fournisseurs ont deux descriptions du même tarif, et aucune n'est complète.

| Source | Lui faire confiance pour | Ne pas lui faire confiance pour |
|---|---|---|
| **Tarif papier** (PDF, catalogue, liste de prix) | Les noms tels que les gens les disent, l'organisation des produits, ce qui est un produit dans un autre produit, les explications, les images, les tables de prix imprimées, les limites écrites | Les règles non écrites : elles n'existent que dans la tête des gens ou dans le tarif informatique |
| **Tarif informatique** (tableur, données d'un configurateur existant, export d'ERP) | Chaque règle, chaque limite, les prix exacts, les dépendances entre options | Le sens : les libellés sont souvent cryptiques, les produits dans les produits sont aplatis en longues listes d'options |
| **Exemples chiffrés** (devis, commandes, résultats du système existant) | Les résultats attendus : ils deviennent des cas de conformité | — |
| **Les personnes** (le bureau d'études du fournisseur) | Les réponses à ce que les documents ne disent pas | — |

Quand les deux descriptions sont disponibles :

- **les prix, les limites et les règles viennent du tarif informatique** ;
- **les noms, la structure et le sens viennent du tarif papier** ;
- quand elles divergent, l'assistant **ne choisit pas** : il liste la divergence pour une personne.

## 2. Méthode

1. **Inventaire.** Lister les gammes, les produits, et pour chaque produit ce que contiennent les sources (tables de prix, listes d'options, limites, notes). Rien n'est encore écrit dans le tarif.
2. **Squelette.** Gammes, produits, et **produits dans des produits** (§3 ci-dessous). Les options communes vont dans un bloc.
3. **Propriétés et valeurs.** Une propriété par chose que l'utilisateur choisit ou saisit. Des identifiants stables tirés du vocabulaire du métier, pas des positions dans la source.
4. **Règles.** Quand une valeur est proposée, les défauts, les choix obligatoires, les limites, les messages. Chaque règle est écrite à partir de la source qui l'énonce.
5. **Prix.** Grilles, montants fixes, tarifs à la mesure, pourcentages. Chaque ligne reçoit un code remise.
6. **Sens.** Des codes de sens tirés du profil du type de produit, et deux formulations pour chaque libellé : celle du métier, et une formulation simple pour le client final.
7. **Cas de conformité.** Tirés d'exemples chiffrés que l'assistant n'a **pas** calculés lui-même (§5).
8. **Contrôle.** Valider, lancer les cas, lire les écarts, corriger, recommencer.
9. **Compte rendu.** Ce qui a été converti, ce qui a été laissé de côté et pourquoi, chaque hypothèse, chaque question ouverte.

## 3. Option ou produit dans un produit

Les tarifs papier montrent en général la structure que les tarifs informatiques ont perdue. Une page de pergola qui contient une section « stores latéraux » avec ses propres choix de toile, de coloris et de moteur décrit un produit dans un produit.

| L'écrire comme | Quand |
|---|---|
| **Une option** (une propriété avec un prix) | Un accessoire simple chiffré à l'intérieur du produit : une télécommande, un supplément de coloris |
| **Un composant** (un produit dans le produit) | La chose a ses propres options ou ses propres limites, ou est aussi vendue seule, ou peut être présente plusieurs fois |

Un produit placé dans un composant peut lui-même contenir des produits ; la profondeur n'est pas limitée. Les dimensions et les coloris qui suivent le parent s'écrivent comme des liaisons, pas saisis deux fois.

**Restructurer, ne pas recopier.** Un tarif papier mal organisé vend en « option » ce qui est en réalité un produit : un screen zip rangé dans un tarif de pergola avec sa propre toile, sa couleur et sa motorisation, ou une option dont les choix contiennent d'autres options. Modélisez-le en composant (un sous-produit), pas en liste à plat comme sur le papier. Faites-le quand la chose a ses propres dimensions, options, motorisation ou limites, se vend aussi seule, ou peut être présente plusieurs fois ; ne le faites pas pour un simple accessoire à un seul prix. Exemple : « Côté : aucun / screen zip 3 m / screen zip 4 m », avec un choix de toile et de moteur sur la page suivante, devient un composant `side_screen` qui accepte le produit `screen_zip`, sa largeur liée à celle de la pergola, au lieu de deux options et d'un écheveau de conditions « si côté screen ». Les exemples chiffrés du papier doivent toujours tomber au centime ; si la restructuration change un prix, gardez la présentation du papier et signalez la question.

## 4. Règles pour l'assistant

1. **Ne jamais inventer un nombre.** Un prix, une limite, un pourcentage est recopié d'une source, sinon il ne figure pas dans le tarif.
2. **Garder la source de chaque nombre.** Ajouter un membre d'extension tel que `"x-source": "catalogue 2026, p. 14, table 3"` à la table, à la valeur ou à la règle. Les lecteurs l'ignorent ; les relecteurs en ont besoin.
3. **Laisser de côté ce qui n'est pas compris.** Une règle à moitié comprise n'est pas écrite. Elle va dans la liste des questions ouvertes, avec l'endroit exact dans la source.
4. **Ne pas recopier la mise en page d'une source.** Aucune position de cellule, aucun nom de feuille, aucun code interne d'un autre système dans le tarif. Décrire le produit, pas le fichier d'où il vient.
5. **Ne pas cacher une divergence.** Deux sources qui donnent deux prix pour la même chose sont toutes deux signalées.
6. **Préférer les formes déclarées.** Une grille, un montant fixe, un tarif à la mesure, un pourcentage. Une expression seulement quand aucune forme déclarée ne convient.
7. **Un fait, un endroit.** Ce que plusieurs produits partagent va dans un bloc ; ce qui diffère va dans les constantes de chaque produit.
8. **S'arrêter au valideur.** Un tarif que le valideur refuse n'est pas livré, quelle qu'en soit la raison.
9. **Écrire une hypothèse de lecture inévitable.** Quand un prix n'a pas de sens sans une supposition (« /m » sans dire de quelle longueur), la supposition est écrite, marquée `"x-assumption": "…"` sur l'objet concerné, et va dans les questions ouvertes.
10. **Une mention que le format ne sait pas dire devient `"x-note"`.** Elle est gardée à côté de ce qu'elle concerne, et n'est pas perdue.
11. **Noter la source d'une constante** dans un membre `"x-sources": { "<nom de la constante>": "…" }` du produit ou du bloc : une constante est une valeur nue et ne peut pas porter de membre elle-même.
12. **Un nombre est un nombre JSON, jamais un texte.** `71.67`, pas `"71.67"`. Un texte est un texte : tout calcul qui l'utilise donne `null` et chaque prix répond « indisponible ». Le valideur avertit.
13. **Ne pas écrire une limite que la source ne donne pas.** Quand la source n'en donne aucune, aucune n'est écrite, le manque est signalé, et le paquet n'est pas déclaré utilisable tant que personne n'a répondu.
14. **Quand la source ne définit aucun code remise**, utiliser un code par famille de produit, et le signaler comme une décision de l'assistant.
15. **Une date donnée seulement au mois** s'écrit au premier du mois ; la précision perdue va dans un `"x-note"`.
16. **« Sur demande »** (« nous consulter ») s'écrit avec la forme de prix `{ "onRequest": true }`, jamais avec un montant inventé. Un choix que le papier ne chiffre pas mais qu'on ne vend pas sans demander est une règle d'effet `request` : « contactez le fournisseur » n'est pas une erreur, le statut devient `on-request`.
17. **Un prix valable seulement à des dimensions exactes** est une grille en recherche `"lookup": "exact"` avec `if_null(grid(…), prix ordinaire)` : là où la grille n'a pas de cellule, le prix ordinaire s'applique.
18. **Une limite du parent qui dépend d'un enfant** s'écrit en règle du parent, qui peut lire les enfants (`c.width`, `sum_of(c, width)`). Les définitions de propriétés du parent ne lisent pas ses enfants.
19. **Un accessoire partagé par plusieurs enfants** (un capteur, une télécommande) est une option du parent, pas de chaque enfant.
20. **Une moins-value est une ligne négative** (`"-45.00"`), jamais un code remise.
21. **Une plus-value que les remises ne touchent pas** (« net », « non remisable ») porte `"net": true`.
22. **Plusieurs côtés semblables** (les quatre côtés d'une pergola, deux stores par côté) s'écrivent une fois, avec `positions` et les agrégats `sum_of`, `count_of`, `any_of`… (partie 1 §6, §8.6).
23. **Des descriptions à variantes seulement avec de vrais textes.** Un texte court et un texte long dans la source deviennent `default` et `detailed` ; une formulation claire pour le client, une note d'atelier ou la formulation propre du fournisseur deviennent `simple`, `factory`, `supplier` seulement si la source les a. Un texte qui ne doit pas atteindre le client vaut `false` pour cette variante. Ne jamais écrire un texte pour remplir une variante.
24. **Poids et contributions écologiques.** Quand le papier donne des poids (verre en kg/m², profilés en kg/m, un poids par modèle), écrire une mesure `weight` (`KGM`). Une contribution écologique est une ligne de type `eco` avec son `scheme` (codes dans `profiles/vocabulary.json`, indicatif), une ligne par éco-organisme ; ne jamais la laisser mêlée à un prix, ne jamais écrire un éco-organisme que le papier ne nomme pas. Une catégorie de TVA imprimée sur le papier est un `taxCategory` sur la ligne.
25. **Le visuel vient du profil.** Pour un produit d'un profil connu, écrire `visual` avec le chemin `type` et les membres que le profil recommande, reliés aux propriétés et valeurs du tarif. Un membre que le tarif ne peut pas fournir est omis, pas deviné.
26. **Les gammes forment un arbre.** Familles et sous-familles deviennent des gammes imbriquées ; une gamme contient des produits ou des sous-gammes, jamais les deux.
27. **La version.** Tout document dit `"oqf": "0.3"` (la 0.4, version courante, n'ajoute rien à un tarif : marqué 0.3, il est lu aussi bien par les programmes de la 0.3 que de la 0.4). Chaque fichier du paquet est listé dans `manifest.json`, sinon le paquet est refusé ; aucun lien symbolique, aucun ZIP avec deux entrées de même chemin, aucun objet JSON avec deux membres de même nom.
28. **Argent.** `tariff.currency` est le code ISO 4217 des montants de la source ; ne convertis jamais. Les remises et coefficients du revendeur restent hors du tarif : dans un document de conditions, une remise va de 0 à 100 et un coefficient est supérieur à 0.
29. **Versions du tarif.** Une fois publiés, `tariff.json` et ses fichiers inclus ne sont jamais modifiés : une correction est une nouvelle `tariff.version`. `print/`, `factory/`, les médias et les catalogues de traduction peuvent changer sans nouvelle version.

## 5. D'où viennent les cas de conformité

Un cas calculé par l'assistant à partir du tarif qu'il vient d'écrire ne prouve rien : la même erreur est des deux côtés. Les cas doivent venir d'ailleurs :

| Origine | Valeur comme preuve |
|---|---|
| Résultats du système existant, rejoués sur de nombreuses configurations | La plus forte : des milliers de cas, chaque option exercée |
| Devis et commandes déjà émis par le fournisseur | Forte : des configurations réelles |
| Exemples chiffrés imprimés dans le tarif papier | Bonne : peu nombreux, mais choisis par le fournisseur |
| Calculés par une personne à partir du tarif papier | Bonne, lente |
| Calculés par l'assistant | Aucune |

Sans exemple chiffré que l'assistant n'a pas calculé, le paquet reste « écrit, validé, non éprouvé » : `oqf verdict` répond FAILED (aucun cas), et c'est juste.

Couvrir, pour chaque produit : les défauts, chaque valeur de chaque option au moins une fois, les dimensions les plus petites et les plus grandes, un pas en dessous et au-dessus de chaque limite, et chaque message.

## 6. La boucle

```
sources ──▶ assistant writes the package ──▶ validate ──▶ run the cases ──▶ differences
                     ▲                                                      │
                     └────────────── corrects, or asks a person ◀───────────┘
```

```bash
node ../tools/reader/bin/oqf.js validate path/to/package
node ../tools/reader/bin/oqf.js test path/to/package
```

Pour fabriquer le manifeste d'un paquet : `node ../agent-kit/tools/make_manifest.mjs chemin/du/paquet` (dépôt `agent-kit` ; `make-manifest.js` du lecteur écrit un manifeste 0.1). Pour un premier essai, passer `tariff.json` seul au valideur (un document seul n'a pas besoin de manifeste).

Un écart a trois causes possibles, et l'assistant doit dire laquelle il croit et pourquoi : le tarif est faux, le cas est faux, ou les sources divergent.

Le travail est terminé quand le valideur accepte le paquet, que chaque cas passe, et que le compte rendu liste ce qui a été laissé de côté.

## 7. Instructions à donner à l'assistant

```
Tu convertis le tarif d'un fournisseur en un paquet OpenQuote Format 0.3.

Lis d'abord, en entier : la spécification (spec/0.4/en/oqf-0.4.md), les schémas JSON
(schemas/0.4/), le profil de chaque type de produit concerné (profiles/), et un exemple complet
(examples/pergola/).

Sources, par ordre d'autorité :
- prix, limites, règles : le tarif informatique, s'il y en a un ; sinon le tarif papier ;
- noms, structure, produits dans des produits, explications : le tarif papier ;
- résultats attendus : les exemples chiffrés fournis. Ne calcule jamais toi-même un résultat attendu.

Règles :
1. N'invente jamais un nombre. Chaque prix, limite et pourcentage porte "x-source" avec son origine exacte.
2. Ce que tu ne comprends pas, tu le laisses de côté et tu le listes comme question ouverte avec son
   emplacement dans la source.
3. Quand deux sources divergent, signale les deux. Ne choisis pas.
4. Aucune trace de la mise en page d'une source : ni position de cellule, ni nom de feuille, ni code
   interne d'un autre système.
5. Utilise un composant (un produit dans un produit) quand la chose a ses propres options ou limites,
   est aussi vendue seule, ou peut être présente plusieurs fois. Sinon utilise une option.
6. Préfère les grilles, les montants fixes, les tarifs à la mesure et les pourcentages aux expressions.
7. Les définitions partagées vont dans des blocs.
8. Une lecture que tu as dû deviner est écrite et marquée "x-assumption", et va dans les questions. Une
   mention du papier que le format ne sait pas dire est "x-note". Un nombre est un nombre JSON, jamais un
   texte. « Sur demande » s'écrit { "onRequest": true }. Aucune limite que la source ne donne pas.
9. Des descriptions à variantes seulement avec les textes de la source. Les poids en mesure "weight" (KGM) ; chaque
   contribution écologique en ligne "eco" avec son "scheme", jamais mêlée à un prix. "visual" tiré du profil du
   type de produit. Les gammes imbriquées en arbre. Une chose vendue en « option » qui a ses propres options ou
   limites est un composant (restructurer la présentation à plat du papier).
10. Tout document dit "oqf": "0.3". Chaque fichier du paquet est listé dans le manifeste ; aucun lien
   symbolique, aucun membre JSON en double. "currency" est celle de la source.

Travaille dans cet ordre : inventaire, squelette, propriétés et valeurs, règles, prix, sens, cas.
Après chaque étape, lance le valideur ; après les prix, lance les cas. Pour chaque écart, dis si tu
crois que c'est le tarif, le cas ou les sources qui sont en cause, et pourquoi.

Livre : le paquet ; un compte rendu avec ce qui a été converti, ce qui a été laissé de côté et pourquoi,
chaque hypothèse, chaque question ouverte, et les résultats du valideur et des cas tels qu'ils
ont été imprimés.
```

## 8. Limites

- **Les tables lues dans un PDF peuvent être fausses** (une colonne décalée, une cellule fusionnée). C'est à cela que servent les cas de conformité : une grille est fiable quand les cas qui la traversent passent.
- **Un assistant ne connaît pas les règles non écrites du métier.** Il ne peut constater qu'une règle manque que lorsqu'un cas échoue.
- **Un tarif informatique peut contenir des prix factices** (un montant énorme qui veut dire « sur demande ») et des branches jamais atteintes. Les chercher avant de se fier à ses prix.
- **Une formule générée se comprend en la faisant calculer sur des entrées simples, pas en la lisant.**
- **Droits.** Convertir un document suppose d'avoir le droit de l'utiliser. Un fournisseur convertit son propre tarif ; toute autre personne a besoin de l'accord du fournisseur.

## 9. Comparer deux descriptions du même tarif

Le même tarif existe souvent deux fois, sur papier et sous forme de fichier informatique, et les deux sont rarement de la même date. Pour les comparer :

1. **Noter la date de chaque source.** Un écart entre deux dates explique beaucoup de différences.
2. **Relier les produits** par leur désignation, puis par leur prix de base ; **relier les options** par leur sens, une à une. Ne pas relier par la position.
3. **Calculer des deux côtés** avec le lecteur, sur des dimensions choisies : les défauts, le minimum facturé pile, juste en dessous, une grande taille.
4. **Pour chaque écart, donner les deux montants et leur rapport.** Un rapport constant sur tout le tarif signale une hausse générale entre deux versions, pas une erreur.
5. **Classer les écarts :** hausse, arrondi, règle absente d'un côté, prix factice, désaccord réel.
6. **Lister ce que chaque source a et que l'autre n'a pas** : une limite, une option, une règle, une image, un nom.

Deux outils font la partie mécanique. `agent-kit/tools/reconcile_numbers.mjs` rapproche un paquet et le papier par leurs nombres, sans lire le sens : les prix retrouvés, la page de chaque table, un rapport constant entre les deux. `oqf bench` rejoue un tableau de prix imprimés (une ligne par prix, avec sa page) sur le paquet, et dit quand tous les écarts ont le même rapport. Ce qu'ils ne peuvent pas trancher est enregistré comme une question pour une personne (`agent-kit/tools/questions.mjs`). Voir le [kit de conversion](https://github.com/openquoteformat/agent-kit/blob/main/README.fr.md).
