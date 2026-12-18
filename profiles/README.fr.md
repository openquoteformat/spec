> English: [README.md](README.md)

# Profils de produit

Un profil est le modèle commun d'un type de produit : éléments, emplacements, codes de sens, caractéristiques principales, et ce dont a besoin un générateur visuel. Voir la spécification (§2.1 codes de sens, §4 produits) et la note de conception [07](../spec/0.1/en/notes/07-semantics-profiles.md).

| Profil | Fichier | État | Base terminologique | Descripteur visuel |
|---|---|---|---|---|
| `pergola` | [pergola.fr.md](pergola.fr.md) | ébauche 0 | — (aucune norme terminologique en anglais repérée pour l'instant) | recommandé |
| `screen` | [screen.fr.md](screen.fr.md) | ébauche 0 | EN 12216 | provisoire |
| `roller-shutter` | [roller-shutter.fr.md](roller-shutter.fr.md) | ébauche 0 | EN 12216 | recommandé |
| `window` | [window.fr.md](window.fr.md) | ébauche 0 | EN 12519 (à confirmer) | recommandé |
| `awning` | [awning.fr.md](awning.fr.md) | ébauche 0 | EN 12216 | provisoire |
| `venetian-blind` | [venetian-blind.fr.md](venetian-blind.fr.md) | ébauche 0 | EN 12216 | provisoire |
| `swing-shutter` | [swing-shutter.fr.md](swing-shutter.fr.md) | ébauche 0 | EN 12216 | provisoire |
| `gate` | [gate.fr.md](gate.fr.md) | ébauche 0 | EN 12433 | provisoire |
| `garage-door` | [garage-door.fr.md](garage-door.fr.md) | ébauche 0 | EN 12433 | provisoire |
| `entrance-door` | [entrance-door.fr.md](entrance-door.fr.md) | ébauche 0 | EN 12519 | recommandé |
| `insect-screen` | [insect-screen.fr.md](insect-screen.fr.md) | ébauche 0 | — | provisoire |

## Méthode pour chaque profil
1. Lister ce que les clients et les revendeurs nomment (caractéristiques principales).
2. Lister ce dont le fournisseur a besoin pour fabriquer (propriétés de l'étape `order`).
3. Lister ce dont un générateur a besoin pour dessiner à distance (éléments, nombres, couleurs).
4. Rattacher à la terminologie normalisée ; donner les termes `fr`/`en`/`de` et une explication en langage simple.
5. Valider avec les vrais tarifs d'au moins deux fournisseurs.

## Conventions du descripteur visuel

Le `visual` d'un produit (spec §12.1) a quatre membres réservés littéraux (`type`, `supplier`, `model`, `fidelity`) et des membres libres que les profils recommandent par type. Les profils `window`, `roller-shutter`, `pergola` et `entrance-door` fixent leur jeu de membres (recommandé) ; les autres sont **provisoires**. Un moteur de rendu choisit son dessin par le plus long préfixe connu de `type` et ignore les membres qu'il ne connaît pas.

- **Les dimensions** sont en millimètres, les angles en degrés, les états (`open`) entre 0 et 1.
- **Une valeur de couleur** est `{ "ral": "7016" }` (un numéro RAL Classic) ou `{ "hex": "#383e42" }`, avec un `finish` facultatif : `matt` | `satin` | `gloss` | `textured` | `wood`.
- **Les littéraux** dans `visual` sont des expressions, donc un texte s'écrit entre apostrophes (`"'casement'"`) ; `type`, `supplier`, `model` et `fidelity` font exception et sont des textes simples.
- **`mount`** (`top` | `front` | `left` | `right` | `back`) peut figurer dans le `visual` d'un **composant** pour dire où il se place sur son parent (un volet roulant sur une fenêtre, un screen sur une pergola).
- **Membres communs** (spec §12.1.1), facultatifs pour tout profil : `environment` (`support`, `reveals`, `lintel`, `depth`, `mounting`, `wallFinish`), `placement` (`anchor` sur une grille de trois par trois, `side` nommé comme dans la saisie), les trois couches de dimensions `opening`, `ordered` et `overall`, et `sides`. Un profil garde ses propres noms là où il en a (`mounting` du volet roulant) ; `mount` ci-dessus reste la place grossière d'un composant sur son parent.
- **Parcours de saisie** (spec §5.7). Un profil PEUT suggérer des `steps` (pour une fenêtre : dimensions, aspect, pose) et dire quelles propriétés sont `required`, `recommended` ou `optional`. Les propriétés dont seule la fabrication a besoin (comme le côté d'ouverture d'un ouvrant) sont `required` avec `stage` `order` : elles ne retiennent pas le devis.
- **Performances et certifications.** Les profils `window`, `entrance-door`, `roller-shutter` et `pergola` recommandent des `performances` (spec §4.5 : thermique, solaire, acoustique, classements, charges) avec leurs normes usuelles, et les schémas de `certifications` (spec §4.6) qui s'appliquent d'ordinaire. Les identifiants sont recommandés, pas obligatoires ; une valeur ou une marque ne s'écrit que si la source l'annonce.
- **Mesures et contribution écologique.** Chaque profil liste les `measures` usuelles (spec §4.4) et les éco-organismes qui s'appliquent d'ordinaire (spec §9.7) ; les codes de schéma sont listés, à titre indicatif, dans [vocabulary.json](vocabulary.json) (`ecoSchemes`).

## Vocabulaire

[vocabulary.json](vocabulary.json) donne les codes de sens communs sous une forme lisible par les programmes : le code, ce qu'il est (propriété, valeur, élément, composant), le libellé du métier et un libellé simple pour le client final, en anglais et en français. Un programme peut reprendre le libellé simple quand un tarif n'en donne pas. C'est un brouillon : les codes peuvent changer.
