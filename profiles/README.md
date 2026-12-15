# Product profiles

A profile is the shared model of a product type: elements, slots, semantic codes, key characteristics, and what a visual generator needs. See the specification (§2.1 semantic codes, §4 products) and the design note [07](../spec/0.1/en/notes/07-semantics-profiles.md).

| Profile | File | Status | Terminology base | Visual descriptor |
|---|---|---|---|---|
| `pergola` | [pergola.md](pergola.md) | draft 0 | — (no EN terminology standard identified yet) | recommended |
| `screen` | [screen.md](screen.md) | draft 0 | EN 12216 | provisional |
| `roller-shutter` | [roller-shutter.md](roller-shutter.md) | draft 0 | EN 12216 | recommended |
| `window` | [window.md](window.md) | draft 0 | EN 12519 (to confirm) | recommended |
| `awning` | [awning.md](awning.md) | draft 0 | EN 12216 | provisional |
| `venetian-blind` | [venetian-blind.md](venetian-blind.md) | draft 0 | EN 12216 | provisional |
| `swing-shutter` | [swing-shutter.md](swing-shutter.md) | draft 0 | EN 12216 | provisional |
| `gate` | [gate.md](gate.md) | draft 0 | EN 12433 | provisional |
| `garage-door` | [garage-door.md](garage-door.md) | draft 0 | EN 12433 | provisional |
| `entrance-door` | [entrance-door.md](entrance-door.md) | draft 0 | EN 12519 | recommended |
| `insect-screen` | [insect-screen.md](insect-screen.md) | draft 0 | — | provisional |

## Method for each profile
1. List what customers and dealers name (key characteristics).
2. List what the supplier needs to manufacture (order-stage properties).
3. List what a generator needs to draw at a distance (elements, counts, colours).
4. Map to the standard terminology; give `fr`/`en`/`de` terms and a plain-language explanation.
5. Validate with at least two suppliers' real tariffs.

## Visual descriptor conventions

The `visual` of a product (spec §12.1) has four reserved literal members (`type`, `supplier`, `model`, `fidelity`) and free members that the profiles recommend per type. The profiles `window`, `roller-shutter`, `pergola` and `entrance-door` fix their member set (recommended); the others are **provisional**. A renderer chooses its drawing by the longest known prefix of `type` and ignores members it does not know.

- **Dimensions** are in millimetres, angles in degrees, states (`open`) between 0 and 1.
- **A colour value** is `{ "ral": "7016" }` (a RAL Classic number) or `{ "hex": "#383e42" }`, with an optional `finish`: `matt` | `satin` | `gloss` | `textured` | `wood`.
- **Literals** in `visual` are expressions, so a text is quoted (`"'casement'"`); `type`, `supplier`, `model` and `fidelity` are the exception and are plain texts.
- **`mount`** (`top` | `front` | `left` | `right` | `back`) may be written on the `visual` of a **component** to say where it sits on its parent (a roller shutter on a window, a screen on a pergola).
- **Common members** (spec §12.1.1), optional for every profile: `environment` (`support`, `reveals`, `lintel`, `depth`, `mounting`, `wallFinish`), `placement` (`anchor` on a three-by-three grid, `side` named as in the entry), the three layers of dimensions `opening`, `ordered` and `overall`, and `sides`. A profile keeps its own names where it has them (`mounting` of the roller shutter); `mount` above remains the coarse place of a component on its parent.
- **Entry path** (spec §5.7). A profile MAY suggest `steps` (for a window: dimensions, appearance, installation) and which properties are `required`, `recommended` or `optional`. Properties that only manufacturing needs (such as the side on which a sash opens) are `required` with `stage` `order`: they do not hold up the quote.
- **Performances and certifications.** The profiles `window`, `entrance-door`, `roller-shutter` and `pergola` recommend `performances` (spec §4.5: thermal, solar, acoustic, classes, loads) with their usual standards, and the `certifications` schemes (spec §4.6) that usually apply. The ids are recommended, not mandatory; a value or a mark is written only when the source states it.
- **Measures and eco-contribution.** Each profile lists the usual `measures` (spec §4.4) and the take-back schemes that usually apply (spec §9.7); the scheme codes are listed, informatively, in [vocabulary.json](vocabulary.json) (`ecoSchemes`).

## Vocabulary

[vocabulary.json](vocabulary.json) lists the shared semantic codes in a form programs can read: the code, what it is (property, value, element, component), the trade wording and a plain wording for end customers, in English and German. A program MAY use the plain wording when a tariff gives none. It is a draft: codes may change.
