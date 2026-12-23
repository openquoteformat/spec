# OpenQuote Format 0.4 : changements depuis la 0.3 (brouillon de travail)

Statut : **brouillon de travail 0.4**. Ce fichier est informatif ; la liste normative est la partie 0 §6. Miroir français de [changes-0.3-0.4.md](../en/changes-0.3-0.4.md). Les changements de la 0.2 à la 0.3 sont dans [changes-0.2-0.3.fr.md](../../0.3/fr/changes-0.2-0.3.fr.md).

Sommaire : 1 Résumé · 2 Ajouté · 3 Changé · 4 Inchangé · 5 Pour les fournisseurs · 6 Pour les développeurs

---

## 1. Résumé

La 0.4 est la 0.3 plus un module facultatif, la **partie 5 (édition du revendeur)** : un revendeur fait ses propres documents à partir du tarif d'un fournisseur, avec ses favoris, ses noms, son logo et ses prix de vente, sans toucher au paquet. Aucun prix ne change.

## 2. Ajouté

- **La partie 5 (édition du revendeur)** : l'édition (marques, noms, signature, choix d'impression), le fichier de paramètres du revendeur, le paquet donné à quelqu'un, et les règles E1 à E12.
- **Une classe de programme** (partie 0 §4.2) : le **moteur d'édition**. **Deux classes de document** (partie 0 §4.1) : l'édition et le fichier de paramètres du revendeur ; et le paquet donné.
- **`whiteLabel`** (`forbidden`, `allowed`, `required`), facultatif, dans `supplier` d'un tarif (partie 1 §3) et dans les conditions du revendeur de la couche `supplier` (partie 1 §13) : si un revendeur peut retirer le nom du fournisseur de ses documents (partie 5 §5.2). Absent, c'est bloqué tant que le revendeur n'a pas déclaré l'accord du fournisseur.
- **Les options d'un modèle d'impression** (partie 3 §4.1, partie 5 §7) : `options`, `optionGroups` et `presets` dans les réglages d'un modèle, déclarés comme des variables.
- **Les prix de vente dans un document** (partie 5 §9.3), et les variables `options`, `brand`, `company` et `source` d'un gabarit (partie 3 §5.5).
- Les schémas `edition.schema.json` et `dealer-settings.schema.json`, et les cas de `conformance/0.4/`.

## 3. Changé

- Partie 0 §4.5 et partie 1 §1.1 : `edition` est un module comme `print` et `factory`, avec le dossier `edition/`.
- Chemins et chaînes de version : le texte est dans `spec/0.4/`, la partie 1 est `oqf-0.4.fr.md`, les schémas sont dans `schemas/0.4/`, le catalogue des fonctions est `print/0.4/functions.json` ; les schémas acceptent `"oqf": "0.1"`, `"0.2"`, `"0.3"` et `"0.4"`, et un module d'impression ou d'usine d'une version antérieure.

## 4. Inchangé

Les expressions, le calcul et ses montants, la commande, le module d'usine, les accords particuliers, les fonctions de l'annexe A et les cas de conformité de la 0.1 à la 0.3.

## 5. Pour les fournisseurs

Rien à faire : un tarif de la 0.1, de la 0.2 ou de la 0.3 peut être imprimé tel quel par un revendeur. Un fournisseur qui veut décider de l'usage de son nom écrit `whiteLabel` dans la prochaine version de son tarif, ou dans les conditions d'un revendeur.

## 6. Pour les développeurs

- Un lecteur de la 0.4 lit de la `0.1` à la `0.4`, et refuse la `0.5`. Un programme de la 0.3 refuse un document marqué `"oqf": "0.4"`.
- Un paquet donné garde l'`oqf` de son manifeste et de son tarif : un lecteur de la 0.3 chiffre un paquet donné dont le manifeste et le tarif sont de la 0.3 ou d'avant, puisqu'il ignore un module qu'il ne connaît pas.
- Un lecteur qui ignore la partie 5 reste conforme. Un lecteur qui lit un tarif de la 0.4 accepte `supplier.whiteLabel` et PEUT l'ignorer.
