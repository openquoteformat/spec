# Écrire un lecteur

> Guide, non normatif. English: [implementing-a-reader.md](implementing-a-reader.md)

Pour un éditeur de logiciel qui veut qu'un outil de devis, un configurateur ou un site marchand lise OpenQuote Format. La spécification est la règle ; ce guide est un chemin pour la parcourir.

## 1. Ce que fait un lecteur

```
tariff ──▶ load ──▶ validate ──▶ ┐
                                 ├──▶ evaluate ──▶ result ──▶ your screens, your documents
user's choices (input) ─────────▶ ┘                      └──▶ order (Part 2)
```

Un lecteur ne garde jamais un état calculé. Il garde ce que l'utilisateur a explicitement choisi, et il recalcule après chaque changement. Le calcul est une fonction pure (partie 1 §11) : c'est ce qui met deux lecteurs d'accord.

Tout ce qui touche à l'affichage vous appartient : listes ou vignettes, ordre des questions, images, 3D.

## 2. Les six pièces

| Pièce | Spécification | Taille dans le lecteur de référence |
|---|---|---|
| Nombres décimaux | partie 1 §2.2 | petite ; prenez une bibliothèque décimale si votre langage en a une bonne |
| Analyse et calcul des expressions | partie 1 §8 | la grammaire tient sur une page ; une vingtaine de fonctions |
| Tables | partie 1 §7 | recherche dans une grille selon trois modes, lignes à clé |
| Définition effective | partie 1 §4.1, §5.2 | fusion des blocs, valeurs tirées d'une table |
| Calcul | partie 1 §11, §6, §9, §10, §12 | le cœur : passes, composants, messages, lignes |
| Validation | partie 1 §15 | la partie la plus longue ; vous pouvez commencer avec le valideur de référence |

Le lecteur de référence (`reference/reader/`) fait environ 4 000 lignes de JavaScript, sans dépendance. Lisez-le quand le texte vous laisse un doute, et signalez ce doute : c'est le texte qu'il faut rendre clair, pas le code qu'il faut recopier.

## 3. Ordre de travail

1. **Nombres et expressions.** Testez-les seuls : chaque ligne des tableaux de la partie 1 §8.3 et §8.6 est un test.
2. **Un produit sans composant.** `examples/roller-shutter` : défauts, valeurs proposées, lignes. Passez ses 8 cas.
3. **Messages et étapes.** Propriétés obligatoires, bornes, règles, étape de commande.
4. **Composants.** `examples/pergola`, puis `examples/bicycle` pour trois niveaux.
5. **La suite de conformité.** `conformance/0.1/` : accepter et calculer les tarifs valides, refuser les invalides.
6. **Commandes** (niveau 2). Écrivez une commande pour une configuration, contrôlez-la avec le lecteur de référence : `oqf order`.

## 4. Pièges

| Piège | Règle |
|---|---|
| Nombres binaires à virgule flottante | Jamais, nulle part dans un calcul. `0.1 + 0.2` doit donner `0.3` |
| Arrondir le total | Arrondir chaque ligne d'abord, additionner ensuite (partie 1 §9.3) |
| Ramener une dimension aux bornes | Une valeur hors limites est gardée et signalée, jamais corrigée (partie 1 §11.3) |
| Choisir « la première valeur » | Seulement quand le tarif dit `{ "first": true }` (partie 1 §5.5) |
| Oublier un choix devenu impossible | Gardez la saisie de l'utilisateur ; elle s'applique de nouveau quand elle redevient possible |
| Prendre `null` pour zéro ou pour faux dans un calcul | `null` reste `null` ; seules les conditions le lisent comme « pas vrai » (partie 1 §8.3) |
| Calculer une propriété une seule fois | Les passes se répètent jusqu'à ce que plus rien ne change (partie 1 §11.2) |
| Un prix manquant affiché à 0 | Il bloque, avec `price-unavailable` (partie 1 §9.3) |
| Montrer les lignes du revendeur au client final | Gardez à part `visibility: dealer` (partie 1 §9.5) |
| Ajouter une ligne eco au total, ou lui appliquer le coefficient du revendeur | Elle est hors des totaux et répercutée au même montant (partie 1 §9.7, §13) |
| Donner un repli à une variante qui vaut `false` | `false` veut dire « aucune description », exprès (partie 1 §2.6) |

## 5. Ce qui entoure le prix

Quand le calcul des prix marche, ajoutez ce que les programmes demandent. Chaque point a une règle courte et testable ; le lecteur de référence (`describe.js`, `visual-diff.js`, `evaluate.js`, `conditions.js`) en montre une réalisation.

| Fonction | Ce que fait votre lecteur | À tester avec |
|---|---|---|
| **Descriptions** (§2.6) | Offrir `describe(item, variante, langue)`. Un texte répond pour toutes les variantes ; dans un ensemble de variantes, un texte est la réponse, `false` veut dire « aucune description » sans repli, une variante absente ou `null` se replie sur `default` ; un texte indexé par langue suit l'ordre des libellés du §2.3. Une description n'est jamais recopiée dans le résultat. | les tests unitaires du lecteur de référence |
| **Locales et repli** (§2.3, §2.7) | N'accepter que les balises du §2.7 (`fr`, `fr-BE`, `zh-Hant-TW` : langue en minuscules de l'ISO 639-1, pays en majuscules de l'ISO 3166-1, trait d'union) et refuser `fr_BE`, `FR-be`, `BEL`, `EU`, `UK`, `419`. Chercher un texte par la demande, ses troncatures (`fr-Latn-BE`, `fr-Latn`, `fr`), la langue par défaut et ses troncatures, la première de `languages` qui a un texte, la plus petite balise ; comparer les balises sans tenir compte de la casse. | `conformance/0.1/valid/translation-catalogues` |
| **Catalogues de traduction** (§2.8) | Charger exactement les fichiers que `tariff.translations` déclare (un absent est une erreur, un non déclaré un avertissement) ; vérifier la grammaire des clés (des identifiants, jamais d'indices) ; à chaque étape de la recherche une entrée de catalogue l'emporte sur le texte en ligne de la même balise ; les couches tardives l'emportent sur les précédentes ; `p.label` et les expressions ne lisent jamais un catalogue ; un catalogue ne change aucun montant, aucune règle, aucune empreinte. Offrir les listes d'extraction et de manques par locale. | `conformance/0.1/valid/translation-catalogues`, les invalides `rule-11-translation-*` |
| **Messages à arguments** (§2.9) | Lire un texte sans argument typé par la règle simple `{chemin}`, un texte qui en a un comme de l'ICU (`plural`, `selectordinal`, `select`, `number`), avec les règles de pluriel et les formats de nombre de la locale sous laquelle le texte a été trouvé (ta bibliothèque ICU, `Intl.PluralRules`) ; une branche `other` est obligatoire. Les résultats gardent des montants et des dates bruts : le formatage est l'affaire du programme. | `conformance/0.1/valid/message-formatting` |
| **Marchés** (§2.7, §3.1) | Lire `market` dans l'entrée, à défaut `defaultMarket`, à défaut `null` ; `market` est un nom réservé ; appliquer les restrictions `markets` avec leur `mode` (`hide`, `block`, `warn`), les ignorer toutes quand le marché est `null`, ne jamais assouplir le mode d'un parent. | `conformance/0.1/valid/market-restrictions` |
| **Arbre des gammes** (§3) | Une gamme contient des produits ou des sous-gammes, jamais les deux ; `display` n'est qu'une indication. Ne construisez pas un menu figé à deux niveaux. | `conformance/0.1/valid/ranges-descriptions-visual` |
| **Mesures** (§4.4) | Les évaluer après les composants et avant les lignes. La valeur d'un article est sa valeur propre plus les totaux des exemplaires de ses composants ; un `null` rend la valeur et le total `null`, jusqu'aux parents. Les nombres sont exacts, non arrondis. | `conformance/0.1/valid/measures` |
| **Performances et certifications** (§4.5, §4.6) | Évaluer les performances juste après les mesures : un nombre, un texte ou `null` (un booléen vaut `null`), rien d'additionné, un exemplaire rapporte les siennes. `performance.<id>` est lisible par les règles, les lignes, les marqueurs, `orderCode` et `visual`, pas par les définitions de propriétés, les membres de composants, les mesures ni les autres performances. Une certification s'applique quand son `when` est absent ou vrai ; celles du fournisseur et des gammes sont statiques et ne sont dans aucun résultat. Ne jamais lire l'horloge pour `validTo`. | `conformance/0.1/valid/performances-certifications` |
| **Contribution écologique** (§9.7) | Garder les lignes eco hors de `unitTotal`, `total` et de toute base de pourcentage. Ajouter une entrée par éco-organisme dans `eco`, avec `unitAmount` (lignes propres plus exemplaires) et `total` (`unitAmount` × `quantity`). | `conformance/0.1/valid/eco-schemes` |
| **Conditions du revendeur** (§13) | Une ligne eco reçoit `purchase = sale = montant` : ni remise ni coefficient. Garder les lignes eco hors des totaux d'achat et de vente. | `oqf` avec un fichier de conditions |
| **Couches de conditions** (§13.4) | Plusieurs documents : les trier fournisseur, programme, revendeur (tri stable), multiplier toutes leurs remises sur le montant non arrondi, puis les accords, puis arrondir une fois ; le coefficient est le dernier donné pour le code. Les refuser toutes si l'une est hors de sa période ou d'un autre fournisseur. Une liste donne `layers` sur les lignes et `purchaseByLayer` sur les articles ; un document seul ne donne ni l'un ni l'autre. | `conformance/0.1/valid/conditions-layers`, `conformance/0.1/invalid-conditions` |
| **Restrictions** (§13.3) | Elles agissent pendant le calcul, non sur les prix : une valeur `hide` ou `block` n'est pas permise, donc aucun défaut ne la choisit ; une saisie qui force une option ou une valeur restreinte est refusée avec le message `restricted` (erreur), jamais chiffrée et jamais écartée en silence. Le mode le plus strict l'emporte. Une restriction avec une période demande la date du programme. | `conformance/0.1/valid/dealer-restrictions`, `conformance/0.1/invalid-conditions` |
| **Accords particuliers** (§13.1) | Arrondissez **une seule fois** : les remises des conditions, puis les étapes des accords, sur le montant non arrondi. La date, les codes, le revendeur et les groupes viennent du programme, jamais de l'horloge. Une ligne nette ne reçoit aucune remise ; exclusif d'abord, puis le meilleur d'un groupe, puis le premier prix net ou la première gratuité. Gardez la trace (`benefits`, `agreements`). | `examples/supplier-agreements/scenarios.json` |
| **Catégorie de taxe** (§9.8) | Recopier `taxCategory` de la ligne, de la propriété ou de la valeur (la valeur l'emporte) vers la ligne du résultat. Ne calculer aucune taxe. | les tests unitaires |
| **Visuel** (§12.1) | Évaluer chaque chaîne de `visual` comme une expression, parcourir objets et tableaux, garder `type`, `supplier` et `model` comme textes littéraux, fusionner les blocs membre par membre (le membre suivant remplace le précédent en entier). Donner à chaque exemplaire de composant le `visual` de son propre produit. | `conformance/0.1/valid/ranges-descriptions-visual` |
| **Changements du visuel** (§12.2) | `diffVisual(résultatPrécédent, résultatSuivant)` renvoie un JSON Patch (`add`, `remove`, `replace`) sur `{ visual, components }`, avec des chemins comme `/components/<id>/<index>/visual/...`. Un patch vide veut dire rien à redessiner. | les tests unitaires |

Un moteur de rendu choisit son dessin d'après le chemin `type`, par le plus long préfixe qu'il connaît, et lit les membres que le [profil](../profiles/README.fr.md) de ce type recommande.

## 6. Dire qu'on est conforme

Passez les exemples et la suite de conformité, gardez la sortie, et donnez le niveau (partie 0 §4) : niveau 1 pour le chiffrage, niveau 2 avec les commandes. Quand votre lecteur et le lecteur de référence ne sont pas d'accord sur un tarif, l'un des deux a tort ou le texte n'est pas clair : signalez-le avec le tarif et l'entrée.
