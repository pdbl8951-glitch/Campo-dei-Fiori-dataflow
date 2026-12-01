// Checks index.html before it is published. Run: node tools/check.mjs
// No dependencies. Exits with code 1 if anything is wrong.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = new URL("../index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const errors = [];
const fail = (msg) => errors.push(msg);

// 1. The main script must parse.
const start = html.indexOf("<script>\n(function");
const end = html.indexOf("</script>", start);
if (start < 0 || end < 0) fail("Main <script> block not found.");
else {
  try { new vm.Script(html.slice(start + 8, end)); }
  catch (e) { fail("Script syntax error: " + e.message); }
}

// 2. Read the data block between the markers.
const a = html.indexOf("// ===== DATA START");
const b = html.indexOf("// ===== DATA END");
if (a < 0 || b < 0) { console.error("Data markers not found."); process.exit(1); }
const ctx = {};
try {
  vm.runInNewContext(html.slice(a, b) + "\nthis.D = {S, LANES, HEALTH, PLAN, GROUPS, STAGES, RAW, E};", ctx);
} catch (e) { console.error("Data block does not run: " + e.message); process.exit(1); }
const { S, LANES, HEALTH, PLAN, GROUPS, RAW, E } = ctx.D;

const STATUSES = ["open", "partial", "unpub", "unknown", "missing", "use"];
const laneIds = new Set(LANES.map((l) => l.id));
const groupIds = new Set(GROUPS.map((g) => g[0]));
const nodes = {};
const cells = new Set();

// 3. Sources.
for (const [k, v] of Object.entries(S)) {
  if (!Array.isArray(v) || v.length !== 2 || !v[0]) fail(`Source ${k}: needs [title, url].`);
  else if (v[1] && !/^https:\/\//.test(v[1])) fail(`Source ${k}: url must start with https:// (or be "" for a source with no public link).`);
}

// 4. Boxes.
for (const r of RAW) {
  const id = r[0];
  if (r.length !== 14) fail(`Box ${id}: has ${r.length} fields, needs 14.`);
  if (nodes[id]) fail(`Box ${id}: id used twice.`);
  nodes[id] = r;
  if (!laneIds.has(r[1])) fail(`Box ${id}: unknown lane ${r[1]}.`);
  if (![0, 1, 2, 3].includes(r[2])) fail(`Box ${id}: col must be 0, 1, 2 or 3.`);
  if (typeof r[3] !== "number" || r[3] < 0) fail(`Box ${id}: row must be a number of 0 or more.`);
  if (!STATUSES.includes(r[4])) fail(`Box ${id}: status ${r[4]} is not allowed (${STATUSES.join(", ")}).`);
  if (r[2] === 3 && r[4] !== "use") fail(`Box ${id}: step 4 boxes must have status "use".`);
  if (r[4] === "use" && r[2] !== 3) fail(`Box ${id}: "use" boxes belong in step 4 (col 3).`);
  for (const k of r[11] || []) if (!S[k]) fail(`Box ${id}: source key ${k} is not in S.`);
  if (r[4] !== "missing" && !(r[11] || []).length) fail(`Box ${id}: only "missing" boxes may have no source.`);
  for (const p of r[13] || []) if (!PLAN[p]) fail(`Box ${id}: plan id ${p} is not in PLAN.`);
  const cell = `${r[1]}|${r[2]}|${r[3]}`;
  if (cells.has(cell)) fail(`Box ${id}: another box already sits at lane ${r[1]}, col ${r[2]}, row ${r[3]}.`);
  cells.add(cell);
}

// 5. Lanes are tall enough.
for (const l of LANES) {
  const rows = RAW.filter((r) => r[1] === l.id).map((r) => r[3]);
  if (!rows.length) fail(`Lane ${l.id}: has no boxes.`);
  else if (l.rows < Math.floor(Math.max(...rows)) + 1) fail(`Lane ${l.id}: rows is ${l.rows}, needs at least ${Math.floor(Math.max(...rows)) + 1}.`);
}

// 6. Routes: only confirmed flows, inside one band, left to right.
for (const e of E) {
  const [f, t, type] = e;
  if (!nodes[f] || !nodes[t]) { fail(`Route ${f} -> ${t}: unknown box.`); continue; }
  if (type !== "flow") fail(`Route ${f} -> ${t}: type must be "flow". Unconfirmed routes are not drawn.`);
  if (nodes[f][1] !== nodes[t][1]) fail(`Route ${f} -> ${t}: crosses bands.`);
  if (nodes[f][2] > nodes[t][2]) fail(`Route ${f} -> ${t}: goes right to left.`);
  if (nodes[f][4] === "missing" || nodes[t][4] === "missing") fail(`Route ${f} -> ${t}: a "missing" box cannot pass or receive data.`);
}

// 7. Plan table.
for (const h of HEALTH) {
  if (!PLAN[h.k]) fail(`Table row ${h.k}: not in PLAN.`);
  if (!GROUPS.some((g) => g[1] === h.theme)) fail(`Table row ${h.k}: theme must be one of the GROUPS labels.`);
  for (const k of h.src) if (!S[k]) fail(`Table row ${h.k}: source key ${k} is not in S.`);
}
for (const [k, p] of Object.entries(PLAN)) {
  if (!groupIds.has(p.grp)) fail(`Plan ${k}: unknown group ${p.grp}.`);
  if (!RAW.some((r) => (r[13] || []).includes(k))) fail(`Plan ${k}: no box on the map serves it.`);
}

// 8. Unused sources (warning only).
const used = new Set([...RAW.flatMap((r) => r[11] || []), ...HEALTH.flatMap((h) => h.src)]);
const unused = Object.keys(S).filter((k) => !used.has(k));

if (errors.length) {
  console.error(`${errors.length} problem(s):\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log(`OK: ${RAW.length} boxes, ${E.length} routes, ${Object.keys(S).length} sources, ${HEALTH.length} table rows.` +
  (unused.length ? `\nWarning: unused sources: ${unused.join(", ")}` : ""));
