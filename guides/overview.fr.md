# Le format en bref (brouillon de travail 0.2)

> Guide, non normatif. English: [overview.md](overview.md)

Résumé du texte normatif. La spécification est traduite en français : [oqf-0.2.fr.md](../spec/0.2/fr/oqf-0.2.fr.md). Le texte anglais [oqf-0.2.md](../spec/0.2/en/oqf-0.2.md) fait foi.

## Ce que contient un tarif

Un tarif est un **paquet** : un dossier (ou un zip `.oqf`) de fichiers JSON, avec les images à côté.

| Brique | Rôle | Exemple |
|---|---|---|
| **Gammes** | L'arbre pour parcourir le catalogue. Sans effet sur le calcul. | Pergolas, Stores verticaux |
| **Produit** | Ce qu'on configure et qu'on chiffre. | Pergola bioclimatique PX |
| **Bloc** | Ce qui est commun à plusieurs produits, écrit une seule fois. | Les options communes à tous les volets d'une gamme |
| **Propriété** | Ce que l'utilisateur choisit ou saisit : choix dans une liste, nombre, oui/non, texte. | Largeur, Manœuvre, Coloris |
| **Valeur** | Un choix possible d'une liste, avec son prix éventuel. | Moteur radio, + 189 € |
| **Composant** | Une place où va **un autre produit**. | Store côté gauche d'une pergola |
| **Table** | Grille de prix à une ou plusieurs entrées (les dimensions, et des choix comme la manœuvre), ou table de données. | Prix par largeur et avancée ; liste des toiles |
| **Règle** | Interdit, avertit ou informe, avec un message. Une table de combinaisons dit quelles options s'excluent. | Surface maximale 28 m² ; ce moteur ne va pas dans ce coffre |
| **Ligne de prix** | Un montant, avec son **code remise**. | Prix de base, éclairage, éco-contribution |

## Options et produits dans des produits

- Une **option** est une propriété dont les valeurs ont un prix. C'est le cas le plus courant : motorisation, coloris, télécommande.
- Un **produit contenu** est un vrai produit placé dans un autre : il a ses propres options, ses propres règles, ses propres prix et ses propres codes remise. Le même produit peut être vendu seul.
- Deux façons de le placer :
  - l'utilisateur le pose (« j'ajoute un store à gauche ») ;
  - une option du produit parent l'apporte (« fermeture de façade : store » fait apparaître le store de façade).
- Le parent peut **imposer** des valeurs à l'enfant (la largeur du store vient de l'avancée de la pergola, elle est verrouillée) ou seulement en **proposer** (le coloris du coffre reprend celui de la structure, mais reste modifiable).
- L'enfant peut lire le parent (« pas de moteur si la pergola n'a pas d'alimentation électrique »), et le parent peut compter ses enfants (« montage en usine : 60 € par store »).

Exemple complet : [examples/pergola](../examples/pergola/).

## Comment le prix se calcule

1. Chaque ligne a un montant et un **code remise**. Le tarif donne des prix publics du fournisseur ; les remises et le coefficient du revendeur restent **hors du tarif**.
2. Formes de prix prévues : montant fixe, prix à l'unité de mesure (au m², au mètre, avec minimum et arrondi de la quantité), pourcentage d'autres lignes, grille, ou formule.
3. Chaque ligne est arrondie **avant** d'être additionnée. Les calculs se font en décimal exact, jamais en nombres binaires.
4. Les conditions du revendeur s'appliquent **ligne par ligne** : achat = montant moins les remises du code, vente = achat × coefficient. Une ligne de contribution écologique fait exception : elle est répercutée au même montant (achat = vente).

## Au-delà du prix

Le même paquet porte aussi ce dont un programme a besoin autour du prix. Rien de tout cela ne change un total.

- **Descriptions à variantes** (§2.6) : une gamme, un produit, une option ou une valeur peut avoir une `description` avec un texte `default` et, en option, des formulations `simple` (client final), `detailed` (métier), `factory` (fabrication) et `supplier` (fournisseur). `false` sur une variante veut dire « aucune, exprès ».
- **Les gammes forment un arbre** (§3) : une gamme contient soit des produits, soit des sous-gammes, sur autant de niveaux que nécessaire, avec une indication `display` (`list`, `images`, `grid`).
- **Mesures** (§4.4) : un poids en `KGM`, une surface, un nombre. Un produit écrit sa propre valeur ; le format ajoute celles des composants. Une ligne de prix peut s'en servir (`measure.weight`).
- **Performances et certifications** (§4.5, §4.6) : des caractéristiques annoncées du produit (un coefficient thermique, un affaiblissement acoustique, une classe de vent) et ses marques (CE, NF, ISO 9001…), gardées comme membres structurés de l'article configuré pour qu'un programme puisse les montrer à part, en tableau ou en pastilles. Elles peuvent dépendre de la configuration, ne changent aucun prix et ne s'additionnent pas sur les composants.
- **Contribution écologique par éco-organisme** (§9.7) : une ligne de type `eco` nomme le `scheme` auquel elle est versée. Elle est listée à part dans le membre `eco` du résultat, jamais dans `unitTotal` ni `total`, et le revendeur la répercute exactement au même montant : ni remise ni coefficient (§13).
- **Catégorie de taxe** (§9.8) : un `taxCategory` (`standard`, `reduced`, `exempt`) sur une ligne, pour que le programme qui applique la TVA connaisse le taux à utiliser. Le tarif n'énonce aucun taux.
- **Descripteur visuel** (§12.1) : un objet `visual` avec un chemin `type` (`window/casement`, `pergola/bioclimatic`) et les membres que le [profil](../profiles/README.fr.md) du type de produit recommande, pour qu'un moteur de rendu puisse dessiner le produit de n'importe quel fournisseur. `diffVisual` (§12.2) donne le JSON Patch entre deux visuels, pour ne redessiner que ce qui a changé.

## Ce qui est garanti

- **Même résultat partout.** Le calcul est une fonction pure : le même tarif et les mêmes choix donnent le même résultat, quel que soit le logiciel et quel que soit l'ordre des clics.
- **Rien n'est choisi en silence.** Le tarif donne une liste ordonnée de valeurs par défaut. Si aucune ne convient, l'option reste « non choisie », et bloque si elle est obligatoire.
- **Rien n'est corrigé en silence.** Une dimension hors limites est gardée telle quelle et signalée. Un choix devenu impossible est signalé, et revient s'il redevient possible.
- **Un prix manquant bloque.** Une case vide dans une grille ne vaut jamais zéro.
- **Devis et commande séparés.** Les options de fabrication ne sont exigées qu'à la commande et ne changent jamais le prix montré au client. Un frais propre au revendeur (palette renforcée) est une ligne à part.
- **Des tests fournis avec le tarif.** Chaque paquet peut embarquer des cas : « avec ces choix, voici le prix attendu au centime ». Un logiciel est conforme quand il les passe tous.

## Ce qui existe aujourd'hui

| Élément | Où | État |
|---|---|---|
| Texte de la spécification | `spec/0.2/en/oqf-0.2.md` (français : `oqf-0.2.fr.md`) | brouillon de travail 0.2 |
| Schémas JSON | `schemas/0.2/` | écrits, contrôlés sur les exemples et sur 190 documents faux |
| Exemple volet roulant | [examples/roller-shutter](../examples/roller-shutter/) | 9 cas calculés à la main |
| Exemple pergola avec stores | [examples/pergola](../examples/pergola/) | 9 cas calculés à la main |
| Exemple vélo, trois niveaux | [examples/bicycle](../examples/bicycle/) | 5 cas calculés à la main |
| Lecteur de référence | le dossier `reader/` du dépôt `tools` | valide, calcule, rejoue les cas ; tous les cas calculés à la main des exemples et de la suite de conformité passent |

Pour essayer :

```bash
node ../tools/reader/bin/oqf.js test examples/pergola/tariff.json examples/pergola/cases.json
```

## Imprimer (facultatif, à partir de la 0.2)

Un paquet peut porter un dossier `print/` qui dit comment son tarif s'imprime : listes de prix, fiches produit, catalogues, en HTML et en PDF. Le tarif ne porte rien pour l'impression, et un prix imprimé n'est jamais copié : chaque montant est demandé à un lecteur quand le document est fait, et marqué pour qu'un contrôle puisse le redemander.

![De la copie du paquet au PDF contrôlé](../spec/0.2/assets/build-chain.fr.svg)

Une liste de prix illustrative de l'exemple des volets roulants, en deux styles :

![Une liste de prix au style classique](../spec/0.2/assets/render-classic.fr.png)

Lire la [partie 3](../spec/0.2/fr/part-3-print.fr.md) (commencer par les §1, §2 et §7), puis la [référence des fonctions](../spec/0.2/fr/annex-a-functions.fr.md). Un lecteur qui ignore `print/` reste conforme.

## Bons de commande et documents du revendeur (facultatif, brouillons 0.3 et 0.4)

Deux brouillons ajoutent chacun un module facultatif, et ne changent rien au calcul d'un prix :

- **Usine** ([partie 4](../spec/0.3/fr/part-4-factory.fr.md), brouillon 0.3) : le bon de commande du fournisseur, rempli depuis une commande, en PDF à vrais champs. Guide : [bons de commande](order-forms.fr.md).
- **Édition du revendeur** ([partie 5](../spec/0.4/fr/part-5-edition.fr.md), brouillon 0.4) : un revendeur imprime le tarif d'un fournisseur avec ses favoris, ses noms, son logo et ses prix de vente, sans toucher au tarif. Guide : [faire vos propres documents](make-your-own-documents.fr.md).

## Ce qui n'y est pas encore

Voir le §16 de la [partie 3](../spec/0.4/fr/part-3-print.fr.md) pour l'impression, le §13 de la [partie 5](../spec/0.4/fr/part-5-edition.fr.md) pour les documents du revendeur ; pour le noyau, le §16 de la [spécification](../spec/0.2/fr/oqf-0.2.fr.md).
