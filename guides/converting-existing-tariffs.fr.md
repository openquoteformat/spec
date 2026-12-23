# Convertir un tarif existant

> Guide, non normatif. English: [converting-existing-tariffs.md](converting-existing-tariffs.md)

La plupart des fournisseurs ont déjà un tarif qui fonctionne dans un système : un tableur, les données d'un configurateur, un ERP. Ce guide décrit comment le transformer en paquet OpenQuote Format et comment prouver que le résultat donne les mêmes prix.

Un convertisseur est un outil à part. Il ne fait pas partie de la spécification, et chaque convertisseur relève de la responsabilité de celui qui le publie.

## 1. Trois façons

| Façon | Convient à | Preuve |
|---|---|---|
| **À la main**, à partir du tarif papier | Petits tarifs, nouveaux produits | Cas calculés par une personne |
| **Avec un assistant IA**, à partir du tarif papier et du tarif informatique | La plupart des tarifs | Cas tirés du système existant ou de devis émis ([guide](ai-assisted-authoring.fr.md)) |
| **Par programme**, à partir des données d'un système existant | Grands tarifs de plusieurs milliers de règles | Des milliers de configurations rejouées des deux côtés |

Les trois se combinent bien : un programme convertit exactement les règles et les prix, un assistant ajoute le sens qui manque aux anciennes données (noms simples, produits dans des produits), et une personne répond aux questions ouvertes.

## 2. Ce qu'il faut convertir, et ce qu'il ne faut pas

Convertir **ce qu'est le produit**, pas la façon dont l'ancien système le stocke :

| Ancien système | OpenQuote Format |
|---|---|
| Une liste où l'utilisateur choisit | Une propriété `choice` et ses valeurs |
| Une valeur affichée seulement dans certains cas | `allowedWhen` |
| Une liste affichée seulement dans certains cas | `visibleWhen` |
| La valeur présélectionnée | Des candidates `default`, dans l'ordre |
| « Il faut choisir » | `required` |
| Une table de prix à deux dimensions | Une table `grid` |
| Un supplément | Un `price` sur la valeur : fixe, à la mesure, en pourcentage |
| Un texte d'erreur à la place d'un prix | Une règle `forbid` avec ce texte |
| Un groupe de listes qui décrit une pièce avec ses propres choix | Un composant : un produit dans le produit |
| Une liste nécessaire seulement à l'usine | Une propriété avec `stage: order` |

Ne pas reprendre : les positions, les codes internes, l'ordre de calcul, ni les comportements qui dépendent de l'ordre des clics de l'utilisateur.

Au-delà du tableau ci-dessus, un convertisseur remplit ce que les anciennes données n'ont souvent pas :

| Dans la source | Dans le paquet |
|---|---|
| Un texte court et un texte long pour le même produit (ligne de catalogue et fiche technique) | `description` à variantes : le court en `default`, le long en `detailed` ; `simple`, `factory` ou `supplier` seulement quand la source a un tel texte. Ne jamais écrire un texte que la source ne donne pas |
| Un texte à ne pas montrer au client final | La variante `false`, exprès (aucun repli), ou simplement pas de variante `simple` |
| Familles et sous-familles | Des gammes imbriquées : une gamme contient des produits ou des sous-gammes, jamais les deux |
| Des poids (verre en kg/m², profilés en kg/m, un poids par modèle) | `measures`, identifiant `weight`, unité `KGM`, additionné sur les composants par le format |
| Coefficient thermique (Uw, Ug), facteur solaire, affaiblissement acoustique en dB, classement air/eau/vent, classe de résistance à l'effraction, charge de vent ou de neige | `performances` (identifiant, `value`, `unit` ou `unitText`, `standard`), jamais une option, une ligne ni un texte libre. Une valeur qui dépend du vitrage ou de la taille est un `match` ou une table ; celle que le papier ne donne pas reste absente (ou `null`). Ne jamais déduire une valeur |
| Marquage CE, NF, Acotherm, ISO 9001, Qualicoat, avec un logo, un niveau ou une date de validité | `certifications` (`scheme`, `reference`, `level`, `validTo`, `media` de rôle `icon`) : sur le produit ou le bloc quand elle décrit l'article configuré (avec un `when` si elle dépend d'un choix ou d'une taille), sur le `supplier` ou la gamme quand elle décrit l'entreprise ou la gamme. Ne jamais écrire une marque que le papier n'annonce pas |
| Une contribution écologique, seule ou mêlée à un prix | Une ligne `eco` par éco-organisme, avec son code `scheme` (la liste de `profiles/vocabulary.json` est indicative), calculée au kilogramme à partir de la mesure de poids, à la pièce ou au forfait. La sortir des prix où elle était mêlée |
| Un taux de TVA imprimé près d'un montant | `taxCategory` sur la ligne (`standard`, `reduced`, `exempt`) ; le taux lui-même reste hors du tarif |
| Le papier est dans une seule langue | `tariff.defaultLanguage` et des chaînes simples : rien d'autre (partie 1 §2.7) |
| Plusieurs langues sur le papier, ou un vocabulaire par pays (`châssis` en Belgique, `fenêtre` en France) | La langue du papier est la langue par défaut ; les autres langues et pays vont dans `translations/<balise>.json` (`fr-BE`, `nl-BE`), déclarés dans `tariff.translations`, indexés par identifiants (partie 1 §2.8). Ne jamais inventer une traduction ; une traduction automatique, quand l'utilisateur la demande, est marquée `"review": "machine"` dans son catalogue |
| Une éco-contribution, une marque ou une option qui n'existe que dans un pays | `when: "market == 'FR'"`, ou `markets` (`only` / `except`, avec un `mode`) sur la ligne, la valeur, le produit ou la gamme ; « non disponible en Belgique » s'écrit `{ "except": ["BE"] }`, `hide` ou `block` selon la décision de l'utilisateur (partie 1 §3.1) |
| Rien sur le dessin, mais un type de produit | `visual` pris dans le [profil](../profiles/README.fr.md) du type : le chemin `type` et les membres reliés aux choix du tarif (une liste de couleurs donne `{ "ral": ... }`) |

**Restructurer un tarif mal organisé.** Un tarif papier range souvent en « option » ce qui est en réalité un produit avec ses propres options : un screen zip proposé dans un tarif de pergola, ou une option dont les choix contiennent d'autres options. Ne recopiez pas cette présentation à plat. Quand la chose a ses propres dimensions, couleurs, motorisation ou limites, se vend aussi seule, ou peut figurer plusieurs fois, modélisez-la en **composant** (un sous-produit du parent) et faites-lui suivre les dimensions du parent par des liaisons. Gardez une simple option pour un accessoire chiffré dans le produit (une télécommande, un supplément de teinte). La preuve ne change pas : les prix des exemples du papier doivent toujours tomber au centime. Voir le [guide pour assistants IA](ai-assisted-authoring.fr.md#3-option-ou-produit-dans-un-produit).

**Ce que le convertisseur écrit est un paquet 0.3.** Tout document dit `"oqf": "0.3"` (la 0.4, version courante, n'ajoute rien à un tarif : marqué 0.3, il est lu aussi bien par les programmes de la 0.3 que de la 0.4) ; chaque fichier est listé dans `manifest.json` (aucun lien symbolique, pas deux entrées de même chemin, aucun objet JSON avec un membre en double) ; `tariff.currency` est le code ISO 4217 des montants de la source, qui ne sont pas convertis. Les remises du revendeur (de 0 à 100) et les coefficients (supérieurs à 0) sont des conditions, gardées hors du tarif. Une fois une `tariff.version` publiée, reconvertir avec d'autres règles ou d'autres prix donne une nouvelle version ; `print/`, `factory/`, les médias et les catalogues de traduction peuvent changer sans nouvelle version. Le texte normatif est la [Partie 1 §1.1](../spec/0.4/fr/oqf-0.4.fr.md).

## 3. Évaluer, ne pas traduire

Les anciens tarifs calculent souvent avec des formules généralistes : recherches, références calculées, astuces sur les textes. Traduire ces formules une à une donne un tarif que personne ne sait lire, et importe dans le nouveau fichier les bizarreries de l'ancien système.

Une meilleure façon, quand l'ancien système peut être exécuté par programme : **évaluer au moment de la conversion**.

- Une règle qui ne dépend de rien devient une constante.
- Une règle qui dépend d'autres choix est évaluée pour chaque combinaison de ces choix, et écrite comme une table de décision : `match operation { 'radio', 'wired' => true; else => false }`.
- Une règle qui dépend des dimensions ne garde que son arithmétique et ses seuils : `rate * width / 1000`, `grid(prices, height, width)`.

C'est l'ancien système qui fait le calcul, donc son comportement exact est conservé sans être réécrit.

## 4. Ordre des clics

Certains systèmes donnent un résultat différent selon l'ordre dans lequel l'utilisateur a cliqué. OpenQuote Format, non : le résultat ne dépend que de ce qui a été choisi. Un convertisseur doit donc choisir un **ordre de référence** dans l'ancien système, en général : les dimensions d'abord, puis les choix dans l'ordre des listes, et prouver la conversion pour cet ordre. Les configurations où l'ancien système est en désaccord avec lui-même sont signalées, pas reproduites.

## 5. Preuve

1. Générer des configurations : les défauts, chaque valeur de chaque liste, les limites de chaque dimension et un pas de chaque côté, puis des combinaisons aléatoires.
2. Exécuter chacune dans l'ancien système et dans un lecteur du paquet converti.
3. Comparer : quelles propriétés sont visibles, quelles valeurs sont proposées, quelle valeur est sélectionnée, chaque ligne de prix, le total, et si la configuration est bloquée.
4. Classer chaque écart et en trouver la cause. Un écart n'est jamais effacé par une moyenne.
5. Garder un échantillon de ces configurations comme cas de conformité du paquet.

Les anciens systèmes calculent souvent en virgule flottante binaire ; OpenQuote Format calcule en décimal. Un écart d'un centime sur un montant peut venir de cela seul. Décider une fois pour toutes de la tolérance, l'écrire dans le compte rendu de conversion, et ne l'appliquer qu'aux montants.

## 6. Compte rendu

Une conversion est livrée avec un compte rendu : ce qui a été converti, ce qui a été laissé de côté et pourquoi, la part des règles écrites en constantes, en tables de décision, en grilles et en expressions, le nombre de configurations rejouées, et chaque écart restant avec sa cause.

Ce qui n'a pas pu être converti est laissé de côté en entier et listé. Un produit à moitié converti est pire qu'un produit absent.
