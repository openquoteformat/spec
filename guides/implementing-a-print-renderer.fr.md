# Écrire un moteur de rendu d'impression

> Guide, non normatif. Les règles sont dans la [partie 3, Impression](../spec/0.2/fr/part-3-print.fr.md) (surtout §5, §7, §10 et §13) et dans la [référence des fonctions](../spec/0.2/fr/annex-a-functions.fr.md).

Pour un éditeur de logiciel qui veut imprimer des tarifs OpenQuote Format depuis son programme : un outil de devis, un configurateur, une boutique en ligne. L'impression est un **module facultatif** (partie 0 §4.5) : un lecteur qui ignore `print/` reste conforme. Ce guide est un chemin à travers ce que doit faire un **moteur de rendu d'impression** (partie 0 §4.2 : il met en œuvre la partie 3 et l'annexe A, demande chaque montant à un lecteur de niveau 1, marque chaque montant, et offre le contrôle).

Il vous faut déjà un lecteur de niveau 1 ([écrire un lecteur](implementing-a-reader.fr.md)). L'implémentation de référence est le dossier `print/` du [dépôt tools](https://github.com/openquoteformat/tools) : un petit programme JavaScript.

## 1. Les six pièces

```
paquet ──▶ charger print/ ──▶ gabarits ──▶ HTML (chaque montant marqué) ──▶ moteur ──▶ PDF
                │               │ les balises de prix interrogent ▲                    │
                │               ▼                                  │                    ▼
                │            votre lecteur ────────────────────────┘                 contrôle
                └──▶ empreintes, droits, règles P1–P9 (validate)
```

| Pièce | Spécification | Ce que c'est |
|---|---|---|
| Le chargeur de paquet | partie 3 §2, §3 | lit `print/manifest.json`, choisit un modèle, vérifie l'empreinte de chaque fichier de `print/` contre le manifeste du paquet |
| Le moteur de gabarits | partie 3 §5 | **Liquid** avec mises en page et blocs (LiquidJS dans l'implémentation de référence ; tout moteur qui donne la même sortie sur les exemples de l'annexe A) |
| Le catalogue de fonctions | annexe A, `print/0.2/functions.json` | les balises et filtres que vous devez fournir, avec leurs alias français |
| Le traitement du Markdown | partie 3 §6 | pages avec en-tête, syntaxe courte `[grid …]`, `{price …}`, blocs `:::` |
| L'étape PDF | partie 3 §8, §10 | papier et marges tirés du CSS, attente de `window.oqfReady`, un moteur qui imprime le média print |
| Le contrôle | partie 3 §13 | rejoue chaque montant et le cherche dans le PDF |

## 2. La règle qui compte : le moteur ne calcule jamais un prix

Chaque montant vient de votre lecteur, et chaque montant est écrit comme un élément qu'on peut redemander (partie 3 §7.2) :

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37"
      data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00">388.00 €</span>
```

Une balise comme `{% price product: "vr_alu37", width: 1200, height: 1500, operation: "radio" %}` fait donc trois choses : elle construit une entrée, elle appelle votre `evaluate` (partie 1 §11), et elle écrit le montant de la ligne avec `data-amount`, `data-product`, `data-input` et `data-line`. Les grilles, `from`, `minimum`, `surcharge`, `example` et les balises d'options suivent la même idée avec d'autres marques (`data-x`, `data-y`, `data-versus`, `data-component`). Le seul calcul permis est de choisir le plus petit de montants que le lecteur a déjà donnés.

## 3. Construire les fonctions à partir du catalogue

`functions.json` est la source unique : noms (anglais), alias français, paramètres, droits, ordre de la syntaxe courte, et **exemples avec leur sortie attendue dans les deux langues**. Servez-vous-en de trois façons :

1. **Générez vos tables d'alias** : `produit` vaut `product`, `grille` vaut `grid`, `largeur` vaut `width`. Les deux formes doivent donner la même sortie.
2. **Générez votre documentation**, comme ce site le fait pour la [référence des fonctions](https://openquoteformat.org/fr/functions/).
3. **Prenez ses exemples comme tests.** Chaque exemple nomme un paquet de `examples/`, un gabarit et la sortie attendue. Rendez le gabarit dans la langue de l'exemple et comparez le DOM (l'ordre des attributs et les espaces entre balises ne comptent pas, annexe A.1). Quand tous les exemples passent en français et en anglais, vos fonctions concordent avec la référence.

Commencez par les fonctions les moins chères (`product`, `label`, `euros`, `mm`, `percent`), puis `price`, `from`, `grid`, puis les options, puis le reste. Une erreur doit être visible dans le document et comptée dans le rapport, jamais remplacée par un montant inventé (partie 3 §5.6).

## 4. La suite de conformité

`conformance/0.2/print/` contient des paquets complets (partie 3 §15) :

- `valid/…` : un validateur doit les accepter (aucune violation de P1 à P9), et un moteur de rendu doit les construire et les contrôler.
- `invalid/rule-P*-…` : un paquet par règle, refusé pour la seule raison que dit le nom de son dossier : un montant écrit à la main (P1), un fichier de `print/` absent du manifeste (P3), une bibliothèque dont l'empreinte diffère (P5), une cible qui ne correspond pas au tarif (P7), une fonction appelée sans son droit (P8), un montant imprimé hors d'une marque (P9). `conformance/0.3/print/` ajoute ce que la 0.3 refuse, un tarif qui n'est pas en `EUR` (P7).

Un validateur signale chaque violation avec son numéro de règle. P8 demande un regard statique sur les gabarits : lister les fonctions que chaque modèle appelle et les comparer aux droits qu'il déclare (le catalogue donne les droits de chaque fonction).

## 5. L'étape PDF

Tout moteur qui met en œuvre CSS Paged Media convient. Il doit lire la taille et les marges dans le CSS, imprimer les fonds, utiliser le média **print**, et **attendre** que `window.oqfReady === true` quand la page porte un script (partie 3 §10.1). Coupez le réseau pendant le rendu et refusez les fichiers hors du dossier du document ; si votre moteur ne le peut pas, refusez un document qui contient un script (partie 3 §2.3). Ne le laissez pas réduire le contenu pour tenir sur un autre papier. L'implémentation de référence pilote Chrome sans interface par le protocole DevTools (`Page.printToPDF` avec `preferCSSPageSize`), et a été testée avec Gotenberg et Paged.js ; le [tableau des moteurs](https://openquoteformat.org/fr/print/#engines) dit ce que chacun fait ou non. Deux points comptent :

- Un **sommaire avec numéros de page** ne peut pas employer `target-counter()` dans Chrome : faites deux passes. Imprimez une fois, lisez la page de chaque cible de lien dans les destinations du PDF, écrivez les numéros dans le HTML, imprimez à nouveau.
- Une **grille plus large que le papier** est coupée sans avertissement par tous les moteurs. C'est pourquoi le contrôle compte les montants dans le PDF.

## 6. Le contrôle

Le contrôle prouve que le document dit ce que dit le tarif (partie 3 §13). Il fait huit choses ; les deux premières en sont le cœur :

1. **Rejeu** : pour chaque élément portant `data-amount`, rappelez votre lecteur à partir de `data-product` et `data-input`, et comparez au centime. Zéro écart.
2. **Texte du PDF** : extrayez le texte (`pdftotext`) et trouvez chaque montant imprimé, autant de fois qu'il est imprimé.
3. Aucun montant hors d'une marque ; 4. les liens ; 5. les pages et leurs tailles ; 6. aucun identifiant brut ; 7. les empreintes de `print/`, aucune adresse réseau et aucune demande bloquée ; 8. aucune erreur visible.

Écrivez le rapport en JSON (partie 3 §13.2) et signalez l'échec par un code de sortie non nul. Un document qui échoue au contrôle ne doit pas être présenté comme un résultat du module.

## 7. Un chemin qui marche

1. Chargez un paquet ; lisez `print/manifest.json` ; vérifiez les empreintes. Passez les paquets `valid/` et `invalid/` comme validateur.
2. Branchez votre moteur de gabarits et les mises en page et blocs du §5.2. Rendez `price`, `from`, `grid` pour un exemple ; regardez le HTML.
3. Ajoutez des fonctions jusqu'à ce que chaque exemple de `functions.json` passe dans les deux langues.
4. Ajoutez le traitement du Markdown et la syntaxe courte ; rendez les catalogues d'exemple.
5. Ajoutez l'étape PDF et le contrôle. Lancez-le sur les exemples de la [galerie](https://openquoteformat.org/fr/print/gallery/) : ce sont les exemples de `spec/examples/`, avec 0 écart attendu.

Guides liés : [imprimer votre tarif](print-your-tariff.fr.md), [écrire un modèle d'impression](write-a-print-model.fr.md).
