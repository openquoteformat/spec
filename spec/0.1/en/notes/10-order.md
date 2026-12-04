# 10 — Order

## Purpose
Send a signed configuration to the supplier with everything needed to manufacture, without re-keying.

## Requirements (draft)
- Order-stage properties (`stage: order`) become **required** when the item moves to `completed`.
- **Order-stage properties MUST NOT change customer-visible price lines.** The validator rejects tariffs where an order-stage property is referenced by a customer price line.
- Dealer charges (`visibility: dealer`, e.g. reinforced pallet) MAY be added at order stage.
- `orderCode` template builds the supplier reference from values (e.g. `"{product}-{height}x{width}-{operation:2}"`).
- **Order envelope**: dealer (id, customer account at supplier), order reference, site reference, delivery address and requested date, contact. Fields aligned with openTRANS / EDIFACT ORDERS.
- The applicable tariff version and supplier conditions are those valid at the **supplier order registration date**; readers MUST re-price before transfer and report differences.
- Transport is out of scope in v1 (file, e-mail, API, EDI). A JSON payload is defined; mappings to EDIFACT and openTRANS MAY be published.

## Open issues
- Order acknowledgement format (supplier → dealer) in v1?
