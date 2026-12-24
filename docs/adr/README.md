# Decision records

This folder holds this repository's own Architectural Decision Records. Each
is written in the Structured MADR format this repository defines, and each is
validated by the repository's own Action on every pull request.

| Record | Title | Status |
| --- | --- | --- |
| [ADR-001](ADR-001-adopt-structured-madr-format.md) | Adopt Structured MADR Format for Project Documentation | accepted |
| [ADR-002](ADR-002-github-action-validator.md) | Shareable GitHub Action for Structured MADR Validation | accepted |
| [ADR-003](ADR-003-adopt-mif-compliance.md) | Adopt MIF Compliance (selectable L1/L2/L3) | accepted |

## Where records live and how they are named

Records in this repository live in `docs/adr/` and are named
`ADR-NNN-kebab-title.md`, with a three-digit number. This is the
[org style standard](https://github.com/modeled-information-format/.github/blob/main/STYLE-GUIDE.md#5-decision-records).
A record keeps its number for good.

The Structured MADR format does not require this folder or this naming. Its
[specification](../../SPECIFICATION.md) and the Action's `path` default still
name `docs/decisions`, and any project that adopts the format may keep its
records there.

## Earlier paths

Until 2026-12-24 these records were at `docs/decisions/` and named
`NNNN-slug.md`, for example `docs/decisions/0001-adopt-structured-madr-format.md`.
ADR-001's Decision section states that earlier rule, and the dated Audit entries
written before the move cite the earlier paths. Both are left as written: they
record what was true on their date. Each record carries a 2026-12-24 Audit
entry for the move, and an `id` in its frontmatter that keeps its projected
MIF `@id` the same as it was under the earlier file name. The headings inside the records keep the four-digit form
(`ADR-0001`) they were accepted with.

The CI jobs `Validate Project ADRs` and `Validate MIF Conformance` read this
folder with `path: docs/adr` and `pattern: "ADR-*.md"`, so this page is not
read as a record.
