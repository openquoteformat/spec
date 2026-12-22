# OpenQuote Format 0.3 : partie 2, la commande (brouillon de travail)

Statut : **brouillon de travail 0.3**. Ce fichier est la **traduction française** du texte normatif anglais [part-2-order.md](../en/part-2-order.md). En cas de différence, le texte anglais fait foi.

La partie 1 ([oqf-0.3.fr.md](oqf-0.3.fr.md)) définit le tarif et le résultat d'une configuration. Cette partie définit comment des articles configurés sont **envoyés au fournisseur** et comment le fournisseur **répond**, sans que rien soit ressaisi. Les numéros de section de la partie 1 sont écrits « partie 1 §n ».

Les mots-clés DOIT, NE DOIT PAS, DEVRAIT, PEUT se lisent comme MUST, MUST NOT, SHOULD, MAY dans la RFC 2119.

Sommaire : 1 Objet · 2 Document de commande · 3 Règles d'une commande · 4 Contrôle d'une commande · 5 Accusé de réception · 6 Hors version 0.3

---

## 1. Objet

Une **commande** porte un ou plusieurs articles configurés d'un revendeur à un fournisseur, avec l'identité du tarif qui a servi à les configurer. Un **accusé de réception** est la réponse du fournisseur.

La façon dont les documents voyagent (fichier, courriel, service web, EDI) n'est pas définie ici. Les deux documents sont en JSON, UTF-8, décrits par `schemas/0.3/order.schema.json` et `schemas/0.3/acknowledgement.schema.json`.

Une commande ne porte pas les conditions du revendeur (partie 1 §13), ni le contenu des accords particuliers du fournisseur (partie 1 §13.1) : le fournisseur connaît ce qu'il a accordé. Elle nomme les accords sur lesquels le revendeur s'est appuyé, et les codes tapés, pour que le fournisseur puisse recalculer.

---

## 2. Document de commande

```json
{
  "oqf": "0.3",
  "order": {
    "id": "D-2026-00417", "date": "2026-11-12",
    "reference": "Chantier Martin", "requestedDelivery": "2026-12-08",
    "comment": "Livraison le matin"
  },
  "supplier": { "id": "demo" },
  "dealer": {
    "id": "FR-80-0042", "name": "Fermetures du Nord", "account": "C01234",
    "contact": { "name": "A. Durand", "email": "commandes@example.com", "phone": "+33 3 00 00 00 00" }
  },
  "delivery": {
    "name": "Fermetures du Nord, dépôt",
    "address": { "lines": ["12 rue des Ateliers"], "postalCode": "80000", "city": "Amiens", "country": "FR" },
    "contact": { "name": "Réception", "phone": "+33 3 00 00 00 01" },
    "instructions": "Quai n° 2"
  },
  "tariff": { "id": "demo_outdoor", "version": "2026.1", "sha256": "…", "contentSha256": "…", "currency": "EUR" },
  "items": [
    { "line": 1, "mark": "Terrasse sud",
      "input": { "product": "bioclim_px", "stage": "order", "values": { "width": 4500, "drain_side": "left" } },
      "result": { "…": "the result of Part 1 §12 for this input" } }
  ]
}
```

| Membre | Sens | Obligatoire |
|---|---|---|
| `oqf` | version de la spécification | oui |
| `order.id` | numéro de commande du revendeur : chaîne non vide de 64 caractères au plus | oui |
| `order.date` | date à laquelle le revendeur émet la commande (date ISO 8601) | oui |
| `order.reference` | texte libre : chantier, dossier du client final | non |
| `order.requestedDelivery` | date de livraison demandée | non |
| `order.comment` | texte libre pour le fournisseur | non |
| `order.market` | le marché des lignes et des règles de panier (partie 1 §9.9) : un code de pays ou `null` ; l'absence signifie le marché par défaut du tarif | non |
| `supplier.id` | le fournisseur à qui la commande est adressée (une clé, partie 1 §2.1) | oui |
| `dealer.id` | l'identifiant du revendeur (chaîne non vide) | oui |
| `dealer.name`, `dealer.account`, `dealer.contact` | nom, numéro de compte client chez le fournisseur, contact | `name` oui |
| `delivery` | où livrer : `name`, `address`, `contact`, `instructions` | non |
| `tariff` | le tarif qui a servi à configurer les articles : `id`, `version`, et `sha256`, `contentSha256`, `currency` | `id`, `version` oui |
| `items` | les articles commandés, au moins un | oui |
| `basket` | les lignes que le tarif définit pour la commande dans son ensemble (partie 1 §9.9) : `{ "lines", "itemsTotal", "total" }`, ci-dessous | lorsque le tarif a `basketLines` ou `basketRules` |
| `agreements` | les accords particuliers du fournisseur (partie 1 §13.1) que le programme du revendeur a appliqués aux prix de la commande : `[{ "id", "version", "codes"? }]`, `codes` étant les codes tapés | non |
| `purchaseTotal` | le total d'achat obtenu par le programme du revendeur avec les conditions et les accords (chaîne décimale) ; indicatif | non |

Un **contact** est `{ "name"?, "email"?, "phone"? }`. Une **adresse** est `{ "lines": [1 à 4 chaînes], "postalCode"?, "city", "country" }`, `country` étant un code ISO 3166-1 alpha-2.

`tariff.sha256` est l'empreinte SHA-256, en hexadécimal minuscule, des octets de `manifest.json` pour un paquet, ou du document de tarif quand le tarif est un document seul.

`tariff.contentSha256` est l'empreinte de **ce qui calcule**. Pour un paquet, elle est faite de `tariff.json` et de chaque fichier de son `include` : pour chacun, une ligne composée de son SHA-256 en hexadécimal minuscule, de deux espaces, de son chemin dans le paquet et d'un saut de ligne (LF) ; les lignes sont triées par chemin (comparé comme des octets UTF-8), et `contentSha256` est le SHA-256 de leur concaténation, en UTF-8. Pour un tarif qui est un document seul hors paquet, sans `include`, c'est le SHA-256 du document. Avec `include`, elle se calcule comme pour un paquet : une ligne pour le document, sous son nom de fichier, et une pour chaque fichier de son `include`, sous son chemin, les deux relatifs au dossier du document. Elle ne change pas quand un bon, un modèle d'impression, une image ou une traduction du paquet change, alors que `sha256` change.

Un programme DEVRAIT écrire les deux. Les empreintes se comparent sans tenir compte de la casse.

`tariff.currency` est facultatif : le code ISO 4217 des montants de la commande. Présent, il DOIT être la devise `tariff.currency` du tarif, et la `currency` d'un résultat de la commande aussi (partie 1 §12).

Un **article commandé** (une entrée de `items`, partie 0 §3) a :

| Membre | Sens | Obligatoire |
|---|---|---|
| `line` | numéro de ligne dans la commande : entier d'au moins 1, unique dans la commande | oui |
| `mark` | texte libre qui repère l'article sur le chantier (« Fenêtre cuisine ») | non |
| `input` | l'entrée de la partie 1 §11.1, avec `stage` égal à `order` | oui |
| `result` | le résultat de la partie 1 §12 pour cette entrée, avec le tarif seul | oui |

Le `result` d'un article commandé est celui de son `input` avec le **tarif seul** : sans conditions du revendeur, donc sans leurs restrictions, et sans accords particuliers. Il NE DOIT PAS porter, à aucun niveau (exemplaires et lignes de panier compris), un membre que ceux-ci ajoutent : `purchase`, `sale`, `layers` et `benefits` sur une ligne ; `purchaseUnitTotal`, `purchaseTotal`, `saleUnitTotal`, `saleTotal`, `purchaseByLayer` et `agreements` sur un article ou un panier ; `restrictions` sur une propriété ; un message `restricted`. Le contrôle refuse la commande et nomme le membre (§4). Le membre `purchaseTotal` de la commande elle-même reste permis, à titre indicatif.

Le **panier** d'une commande est ce que le tarif ajoute aux articles dans leur ensemble : des frais de mise en route dus une fois par commande, un port, une remise sur la quantité de la commande (partie 1 §9.9). Il a les membres du résultat d'un panier qui ne dépendent d'aucun texte : `lines` (les lignes du panier, comme les lignes d'un article, partie 1 §12), `itemsTotal` (la somme des `total` des articles, contribution écologique exclue) et `total` (`itemsTotal` plus les lignes). Les articles sont ceux de la commande, calculés ensemble par le tarif ; le programme du revendeur écrit ce qu'il a obtenu.

```json
"basket": { "lines": [ { "id": "carriage", "kind": "fee", "amount": "45.00", "discountCode": "std", "visibility": "customer" } ],
            "itemsTotal": "300.00", "total": "345.00" }
```

La quantité d'un article commandé est `input.quantity`. Le **marché** d'un article commandé est `input.market` et `result.market` (partie 1 §3.1) : chaque article a le sien, puisqu'une commande peut contenir des articles vendus dans des pays différents ; le pays de l'adresse de livraison n'est pas le marché, sauf si l'entrée le dit.

---

## 3. Règles d'une commande

1. Une commande est pour **un fournisseur et une version de tarif**. Des articles configurés avec plusieurs tarifs vont dans plusieurs commandes.
2. `tariff.id` et `tariff.version` de la commande, et `result.tariff` de chaque article commandé, DOIVENT être égaux.
3. Chaque article commandé DOIT avoir `input.stage` égal à `order`, et son `result.status` DOIT être `ok` : une configuration bloquée, ou sur demande, ne peut pas être commandée.
4. Chaque `result` DOIT être le résultat du calcul de son `input` avec la version de tarif nommée, et avec rien d'autre (§2, §4).
5. Les numéros `line` DOIVENT être uniques.
5a. Lorsque le tarif a `basketLines` ou `basketRules` (partie 1 §9.9), la commande DOIT porter `basket`, et le panier que le tarif donne pour les articles de la commande DOIT avoir le statut `ok` : une règle de panier qui interdit, ou une ligne de panier indisponible ou sur demande, refuse la commande comme le fait un article bloqué.
6. La version de tarif qui s'applique est celle qui est valide à la **date de commande au fournisseur** (partie 0 §3, partie 1 §3) : la date à laquelle le fournisseur enregistre la commande. Un revendeur DEVRAIT recalculer ses articles commandés avec la version valide à `order.date` avant l'envoi, et prévenir l'utilisateur quand un montant a changé depuis le devis.

**Un revendeur qui a des restrictions** (partie 1 §13.3). Les restrictions peuvent changer une valeur par défaut : un résultat évalué avec elles n'est donc pas le résultat du tarif seul. Avant d'écrire un article commandé, le programme du revendeur DOIT :

1. évaluer l'entrée avec les conditions du revendeur, restrictions comprises : le statut DOIT être `ok` ;
2. écrire dans `input.values` chaque valeur que les restrictions ont changée par rapport au tarif seul (`null` quand elles laissent la propriété sans valeur, `false` pour un booléen), et de même dans `input.components` pour les exemplaires de composants, autant qu'une entrée peut fixer leurs valeurs (partie 1 §11.1) ;
3. évaluer de nouveau cette entrée sans les conditions : c'est le `result` de la commande.

Les valeurs et les montants du tarif (les valeurs des propriétés, les lignes et leur `amount`, `unitTotal`, `total`, les exemplaires) DOIVENT être les mêmes qu'à l'étape 1. Pour un booléen, l'absence de valeur compte pour `false`. Quand autre chose diffère, l'article ne peut pas être commandé tant que l'utilisateur n'a pas choisi la valeur. Une propriété qu'une restriction masque et que le tarif n'accepte pas sans valeur ne laisse rien à choisir à l'utilisateur : l'article ne peut pas être commandé avec cette restriction, et un programme le dit.

---

## 4. Contrôle d'une commande

Un programme **contrôle** une commande par rapport à un tarif comme suit. La commande est **acceptée par le contrôle** quand aucune étape n'échoue.

1. La commande respecte le schéma.
2. Les `supplier.id`, `tariff.id` et `tariff.version` du tarif sont ceux de la commande. L'empreinte correspond lorsque le tarif est disponible avec ses octets (les empreintes se comparent sans tenir compte de la casse) : quand la commande a `tariff.contentSha256`, elle seule décide, et un `sha256` différent n'est alors qu'une information (le paquet a changé, pas ce qui calcule) ; quand elle ne l'a pas, `tariff.sha256`, s'il est présent, correspond. `tariff.currency` et la `currency` de chaque résultat, quand elles sont présentes, sont la devise du tarif.
3. Les règles du §3 sont respectées.
4. Aucun `result`, à aucun niveau, ne porte un membre du §2 qu'ajoutent les conditions du revendeur, les restrictions ou les accords. Pour chaque article commandé, le calcul de `input` avec le tarif donne un résultat **égal** à `result` : les mêmes `product`, `stage`, `market`, `hidden`, `quantity`, `status`, `unitTotal`, `total` et `orderCode` ; les mêmes propriétés avec les mêmes `visible`, `value` et `origin` ; les mêmes lignes avec les mêmes `id`, `kind`, `amount`, `discountCode`, `visibility`, `net` (absent compte pour `false`) et `taxCategory` (absent des deux côtés quand la ligne n'en a pas), dans le même ordre ; les mêmes `eco` (la contribution écologique par éco-organisme, partie 1 §9.7 : les mêmes `scheme`, `taxCategory`, `unitAmount` et `total`, dans le même ordre, et aucun lorsqu'il n'y en a pas) et les mêmes `measures` (partie 1 §4.4 : les mêmes `id`, `unit`, `value` et `total`, dans le même ordre) ; les mêmes `performances` (partie 1 §4.5 : les mêmes `id`, `value`, `unit`, `unitText` et `standard`, dans le même ordre, et aucune lorsqu'il n'y en a pas) et les mêmes `certifications` (partie 1 §4.6 : les mêmes `id`, `scheme`, `reference`, `level` et `validTo`, dans le même ordre, et aucune lorsqu'il n'y en a pas) ; notez que `unitTotal` et `total` n'incluent pas la contribution écologique ; les mêmes messages par `code`, `rule`, `severity` et `on`, dans n'importe quel ordre ; et exactement les mêmes composants et exemplaires, avec la même comparaison pour chaque exemplaire, récursivement : un composant ou un exemplaire de la commande que le calcul n'a pas refuse la commande, à tout niveau (l'`assembly` d'une entrée de composant, partie 1 §6, est déclaré par le tarif, ne change aucun calcul et n'est pas comparé ; une commande est présentée comme un seul article avec ses exemplaires dessous, partie 1 §12.4). Les nombres sont comparés numériquement, les montants comme du texte. `text`, `label` et `visual` ne sont pas comparés. Un exemplaire est calculé à l'étape de son parent (partie 1 §11.1) : le `stage` comparé pour un exemplaire est donc celui de l'article commandé.

5. Lorsque la commande porte `basket`, ou que le tarif a `basketLines` ou `basketRules`, les articles de la commande (leur `input`, dans l'ordre de `items`) sont calculés ensemble comme un panier (partie 1 §9.9, avec le marché `order.market`). Le statut du panier est `ok` (§3 règle 5a), et `basket` a les mêmes `lines` (les mêmes `id`, `kind`, `amount`, `discountCode`, `visibility`, `net` (absent compte pour `false`) et `taxCategory`, dans le même ordre), le même `itemsTotal` et le même `total`. Les montants sont comparés comme du texte.

**Accords et total d'achat.** Le contrôle d'une commande compare des montants catalogue, jamais des prix d'achat : `agreements` et `purchaseTotal` n'y prennent donc aucune part. Quand la commande porte `agreements`, le fournisseur DEVRAIT recalculer les prix d'achat avec ses propres conditions et les accords en vigueur à la date où il enregistre la commande (partie 1 §13.2), quel que soit ce qu'a obtenu le programme du revendeur : un code faux, un accord terminé ou qui n'est pas celui du revendeur donne un autre prix, et un écart avec `purchaseTotal` n'est pas une erreur de la commande ; le fournisseur le dit dans le `message` de l'accusé de réception (§5).

Le contrôle ne compare pas les dates : la version de tarif qui s'applique est décidée par le fournisseur (§3 règle 6).

Un fournisseur DOIT contrôler une commande avant de l'enregistrer. Une différence à l'étape 4 signifie que le programme du revendeur et le tarif ne sont pas d'accord : la commande est refusée, jamais corrigée en silence.

---

## 5. Accusé de réception

Le fournisseur répond à une commande par un accusé de réception.

```json
{
  "oqf": "0.3",
  "acknowledgement": {
    "order": "D-2026-00417", "supplierOrder": "AR-88412", "date": "2026-11-13",
    "status": "accepted", "plannedDelivery": "2026-12-10", "comment": ""
  },
  "supplier": { "id": "demo" },
  "dealer": { "id": "FR-80-0042" },
  "tariff": { "id": "demo_outdoor", "version": "2026.1" },
  "items": [ { "line": 1, "status": "accepted" } ]
}
```

| Membre | Sens | Obligatoire |
|---|---|---|
| `acknowledgement.order` | le `order.id` auquel on répond | oui |
| `acknowledgement.supplierOrder` | le numéro de commande propre au fournisseur | sauf en cas de refus |
| `acknowledgement.date` | date à laquelle le fournisseur a enregistré ou refusé la commande | oui |
| `acknowledgement.status` | `accepted`, `accepted-with-changes` ou `rejected` | oui |
| `acknowledgement.plannedDelivery`, `comment` | date de livraison prévue, texte libre | non |
| `tariff` | la version de tarif que le fournisseur a appliquée | oui |
| `items` | une entrée par ligne de la commande | oui |
| `basket` | le panier que le fournisseur applique, de la forme du `basket` de la commande (§2) | non |

Une entrée des `items` d'un accusé de réception a `line`, `status` (`accepted`, `changed`, `rejected`), et :

- quand il est `changed` : `result`, le résultat que le fournisseur applique, et `differences`, un tableau de `{ "path", "ordered", "acknowledged" }` qui nomme ce qui a changé (par exemple `{ "path": "lines.base.amount", "ordered": "9730.00", "acknowledged": "9890.00" }`). Un `path` nomme un membre du résultat de l'article commandé, avec des noms séparés par des points : `status`, `unitTotal`, `total`, `properties.<id>.<member>`, `lines.<id>.<member>`, `eco.<scheme>.<member>`, `measures.<id>.<member>`, `performances.<id>.<member>`, `certifications.<id>.<member>`, `messages`, et `components.<id>[<index>].<path>` pour un exemplaire (l'indice compte à partir de 0) ;
- quand il est `rejected` ou `changed` : `message`, un texte pour le revendeur.

Règles :

1. `status` vaut `accepted` quand rien ne change : chaque entrée est `accepted` et le panier est celui de la commande ; `rejected` quand le fournisseur refuse la commande en entier, chaque entrée étant alors `rejected` (une commande dont toutes les entrées sont `rejected` est refusée en entier) ; sinon `accepted-with-changes`, aussi quand chaque entrée est `accepted` et que seul le panier appliqué diffère : le fournisseur le donne alors dans `basket`.
2. Quand le fournisseur applique une autre version de tarif que celle de la commande (§3 règle 6), `tariff` la nomme, et chaque entrée dont le résultat diffère est `changed`.
3. Une commande `accepted-with-changes` n'engage personne tant que le revendeur n'a pas accepté les changements. La façon dont cet accord est donné n'est pas définie ici.

---

## 6. Hors version 0.3

Les modifications d'une commande enregistrée, les livraisons partielles, une ligne de panier choisie par le revendeur (un mode de livraison : les articles portent leurs propres choix), les factures, les bons de livraison, et la correspondance avec EDIFACT ORDERS / ORDRSP et openTRANS. Une correspondance PEUT être publiée à part.
