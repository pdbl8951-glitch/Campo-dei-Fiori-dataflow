# Rules for AI agents editing this repo

This repo holds one web page, `index.html`: the **Campo dei Fiori** data map of a PSSD student project at Politecnico di Milano. It shows, for each row of the team's collection plan, who collects the data today, what the data is, where it is kept and who uses it.

The live page is a claude.ai artifact: https://claude.ai/artifact/Bfgtop2NVPvKADdffVqb9L. It is **published from this repo by the owner's Claude**. Pushing to GitHub does not change the live page by itself.

## What to edit

- Edit only the data block in `index.html`, between `// ===== DATA START` and `// ===== DATA END`.
- Each box, route, source and table row sits on its own line, so diffs stay readable.
- Change the page code (CSS, script) only when you are asked to.
- Page text is in **English**.

## The data

| Name | One entry is | Fields |
|---|---|---|
| `S` | a source | `"key": [title, url]`; url is `""` only for a source with no public link |
| `LANES` | a band (topic) | `id`, `name` (1–2 short lines), `full`, `rows` (grid rows the band needs) |
| `RAW` | a box | `[id, lane, col, row, status, title, tag, what, how, combine, missing, [source keys], indicator and unit, [plan ids]]` |
| `E` | a route | `[from, to, "flow", optional label]` |
| `PLAN` | a row of the collection plan | `grp, row, ids, ind, method, freq, purpose, mark, caveat` |
| `HEALTH` | a row of the table at the bottom | plan fields plus `unit, who, pub, access, cdf, gaps, src` |

**Columns (`col`)**
- 0: who collects
- 1: what the data is
- 2: where it is kept
- 3: who uses it

**Box id prefixes**
- `c_`: collector
- `d_`: data
- `s_`: store
- `u_`: use

**Status**
- `open`: anyone can get it.
- `partial`: summaries, press reports or on request.
- `unpub`: held by an organisation; no public version found.
- `unknown`: sharing could not be found out.
- `missing`: we looked and found no dataset, log or report.
- `use`: someone uses the data to decide something. Use boxes go in column 3 only.

## Evidence rules

1. **Every box cites at least one source key from `S`.** The only exception is a `missing` box.
2. **Draw a route only when a source confirms that the data passes that way.** Do not add dotted, unconfirmed or "expected" routes, and do not add hypotheses.
3. **Routes stay inside one band and go left to right.** A `missing` box has no routes.
4. **Keep facts as the source states them.** Write numbers, dates and units as the source gives them, and do not round. If two sources disagree, write both in the box and name each source.
5. **Write "not checked" where something was not checked.** Do not guess it.
6. **Add new sources to `S`.** Use a short key and a descriptive English title, such as `"VareseNews 2024: urgent works on the eastern branch of the Tinella after 12 July"`.

## Before you commit

Run the check, and fix everything it reports:

```
node tools/check.mjs
```

It needs only Node 18 or later, and checks:
- the script syntax
- duplicate ids and boxes in the same cell
- unknown lanes, statuses, sources and plan ids
- band heights
- routes that are unconfirmed, cross bands, go right to left or touch a `missing` box

Write commit messages that say what changed and which source supports it.
