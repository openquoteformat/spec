# OpenQuote Format 0.3: conformance cases of the print module

The suite of 0.2 (`conformance/0.2/print/`) applies to 0.3. This folder holds only the cases for what 0.3 adds to the rules of Part 3 §15. Every supplier, tariff and price is fictitious. Each folder is a complete package.

| Path | What a program must do |
|---|---|
| `invalid/rule-P7-currency-not-eur/` | The currency of the tariff is `CHF`. Report **P7**, and refuse to build a document (Part 3 §7.7). |
