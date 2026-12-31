// Golden wiring test: load vendored MIF schemas + level profiles via Ajv2020 and
// validate hand-built per-level objects. Run: node .github/test/profiles.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import yaml from "yaml";

const here = dirname(fileURLToPath(import.meta.url));
const S = join(here, "..", "schema");
const load = (p) => JSON.parse(readFileSync(join(S, p), "utf8"));

const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
// register in dependency order; refs resolve by $id
ajv.addSchema(load("definitions/entity-reference.schema.json"));
ajv.addSchema(load("mif.schema.json"));
ajv.addSchema(load("profiles/level-1.schema.json"));
ajv.addSchema(load("profiles/level-2.schema.json"));
ajv.addSchema(load("profiles/level-3.schema.json"));

const P = {
  1: ajv.getSchema("https://smadr.dev/schemas/mif-profile-level-1.schema.json"),
  2: ajv.getSchema("https://smadr.dev/schemas/mif-profile-level-2.schema.json"),
  3: ajv.getSchema("https://smadr.dev/schemas/mif-profile-level-3.schema.json"),
};

const L1 = {
  "@context": "https://mif-spec.dev/schema/context.jsonld",
  "@type": "Concept",
  "@id": "urn:mif:670071d9-ae4a-5c66-ae0b-1b0d81cc8047",
  conceptType: "semantic",
  content: "We adopt Rust as the implementation language.",
  created: "2025-12-28T00:00:00Z",
  title: "Rust as Implementation Language",
};
const L2 = {
  ...L1,
  namespace: "semantic/decisions/architecture",
  modified: "2026-01-04T00:00:00Z",
  tags: ["rust", "language-choice"],
  temporal: { recordedAt: "2025-12-28T00:00:00Z" },
  relationships: [
    { type: "relates-to", target: "/decisions/0002-three-layer-storage.md" },
    { type: "supersedes", target: "/decisions/0000-prior.md" },
  ],
  entities: [
    { "@type": "EntityReference", entity: { "@id": "urn:mif:entity:technology:rust" }, entityType: "Technology", name: "rust" },
  ],
};
const L3 = {
  ...L2,
  temporal: { recordedAt: "2025-12-28T00:00:00Z", validFrom: "2025-12-28T00:00:00Z" },
  provenance: { sourceType: "user_explicit", trustLevel: "user_stated" },
  summary: "Rewrite from Python to Rust for performance and distribution.",
  citations: [
    { "@type": "Citation", citationType: "documentation", citationRole: "background", title: "Rust Book", url: "https://doc.rust-lang.org/book/" },
  ],
};

let fail = 0;
const check = (label, fn, obj, want) => {
  const ok = fn(obj);
  const pass = ok === want;
  if (!pass) { fail++; console.log(`  FAIL ${label}: got ${ok}, want ${want}`, fn.errors?.slice(0, 2)); }
  else console.log(`  ok   ${label}`);
};

console.log("Positive: each level object validates against its profile");
check("L1 vs level-1", P[1], L1, true);
check("L2 vs level-2", P[2], L2, true);
check("L3 vs level-3", P[3], L3, true);
console.log("Monotonic: higher objects also satisfy lower profiles");
check("L2 vs level-1", P[1], L2, true);
check("L3 vs level-2", P[2], L3, true);
console.log("Both spellings of a namespace are read: the older one, with an underscore, stays valid");
check("L2 with _semantic/ vs level-2", P[2], { ...L2, namespace: "_semantic/decisions/architecture" }, true);
console.log("Negative control: a thin object must FAIL a higher profile");
check("L1 vs level-2 (must fail)", P[2], L1, false);
check("L2 vs level-3 (must fail)", P[3], L2, false);

console.log("Negative control: MIF 1.4.0 rejects a non-UUID concept @id");
check("slug @id vs level-1 (must fail)", P[1], { ...L1, "@id": "urn:mif:smadr:subcog:0001-use-rust" }, false);
console.log("Positive: memoryType alone satisfies the type requirement (MIF 1.4.0)");
{
  const { conceptType, ...rest } = L1;
  check("memoryType-only vs level-1", P[1], { ...rest, memoryType: conceptType }, true);
}

console.log("Projector: concept ids are urn:mif:<uuid> and match the MIF namespace");
{
  const { conceptId, MIF_NAMESPACE } = await import("../bin/mif-project.js");
  const eq = (label, got, want) => {
    if (got === want) console.log(`  ok   ${label}`);
    else { fail++; console.log(`  FAIL ${label}: got ${got}, want ${want}`); }
  };
  // python3 -c 'import uuid;print(uuid.uuid5(uuid.NAMESPACE_URL,"https://mif-spec.dev"))'
  eq("namespace", MIF_NAMESPACE, "2d637db4-b33e-5a8f-9663-b8dff8cf358b");
  const U = "7b3c1e90-5a2f-4c8d-9e10-2f6a4b8c1d3e";
  const want = "urn:mif:670071d9-ae4a-5c66-ae0b-1b0d81cc8047";
  eq("slug id", conceptId({ id: "0001-use-rust" }, "subcog", "x").id, want);
  eq("slug id is kept as replaced", conceptId({ id: "0001-use-rust" }, "subcog", "x").replaced, "0001-use-rust");
  eq("no id falls back to file slug", conceptId({}, "subcog", "0001-use-rust").id, want);
  eq("legacy structured urn maps to the same id", conceptId({ id: "urn:mif:smadr:subcog:0001-use-rust" }, "p", "x").id, want);
  eq("bare uuid", conceptId({ id: U }, "p", "x").id, `urn:mif:${U}`);
  eq("bare uuid is not replaced", conceptId({ id: U }, "p", "x").replaced, null);
  eq("uppercase uuid is lowercased", conceptId({ id: U.toUpperCase() }, "p", "x").id, `urn:mif:${U}`);
  eq("concept urn", conceptId({ id: `urn:mif:${U}` }, "p", "x").id, `urn:mif:${U}`);
  eq("urn:uuid form", conceptId({ id: `urn:uuid:${U}` }, "p", "x").id, `urn:mif:${U}`);
  eq("braced form", conceptId({ id: `{${U}}` }, "p", "x").id, `urn:mif:${U}`);
}

console.log("Projector: memoryType, aliases, superseded-by");
{
  const { projectAdr } = await import("../bin/mif-project.js");
  const ok = (label, cond) => { if (cond) console.log(`  ok   ${label}`); else { fail++; console.log(`  FAIL ${label}`); } };
  const base = { id: "0001-use-rust", project: "subcog", created: "2025-12-28" };
  const mt = projectAdr({ ...base, memoryType: "episodic" }, "Body.", { level: 1, filename: "0001-use-rust.md" });
  ok("memoryType kept, no conceptType synthesized", mt.memoryType === "episodic" && !("conceptType" in mt));
  ok("memoryType-only projection passes level-1", P[1](mt));
  ok("replaced slug id lands in aliases", JSON.stringify(mt.aliases) === JSON.stringify(["0001-use-rust"]));
  const sup = projectAdr({ ...base, "x-superseded-by": "0002-x" }, "Body.", { level: 2, filename: "0001-use-rust.md" });
  ok("x-superseded-by projects as superseded-by", sup.relationships?.[0]?.type === "superseded-by");
}

console.log("Projector: a derived namespace has no underscore, and a stated one is kept as written");
{
  const { projectAdr } = await import("../bin/mif-project.js");
  const eq = (label, got, want) => {
    if (got === want) console.log(`  ok   ${label}`);
    else { fail++; console.log(`  FAIL ${label}: got ${got}, want ${want}`); }
  };
  const base = { id: "0001-use-rust", project: "subcog", created: "2025-12-28" };
  const opts = { level: 2, filename: "0001-use-rust.md" };
  eq("with a category", projectAdr({ ...base, category: "Data Storage" }, "Body.", opts).namespace, "semantic/decisions/data-storage");
  eq("without a category", projectAdr(base, "Body.", opts).namespace, "semantic/decisions");
  eq("stated, older spelling", projectAdr({ ...base, category: "x", namespace: "_semantic/decisions/kept" }, "Body.", opts).namespace, "_semantic/decisions/kept");
  eq("stated, new spelling", projectAdr({ ...base, category: "x", namespace: "semantic/decisions/kept" }, "Body.", opts).namespace, "semantic/decisions/kept");
  const derived = projectAdr({ ...base, category: "Data Storage" }, "Body.", opts);
  eq("a derived namespace passes level-2", P[2](derived), true);
}

console.log("Ontology: the version that a record names exists, is valid, and declares semantic");
{
  const { projectAdr, ONTOLOGY_VERSION } = await import("../bin/mif-project.js");
  const ok = (label, cond) => { if (cond) console.log(`  ok   ${label}`); else { fail++; console.log(`  FAIL ${label}`); } };
  const typed = projectAdr({ id: "0001-use-rust", created: "2025-12-28" }, "Body.", { level: 2, filename: "0001-use-rust.md", ontologyEnabled: true });
  ok("a typed record names that version", typed.ontology?.id === "structured-madr" && typed.ontology?.version === ONTOLOGY_VERSION);
  const file = join(here, "..", "ontologies", "structured-madr", `${ONTOLOGY_VERSION}.yaml`);
  const doc = yaml.parse(readFileSync(file, "utf8"));
  ok("the file states the same version", doc.ontology?.version === ONTOLOGY_VERSION);
  const validOntology = ajv.compile(load("ontology/ontology.schema.json"));
  const valid = validOntology(doc);
  if (!valid) console.log(validOntology.errors?.slice(0, 3));
  ok("the file fits the vendored ontology schema", valid);
  const roots = Object.keys(doc.namespaces || {});
  ok("it declares semantic, and no root with an underscore", roots.includes("semantic") && !roots.some((r) => r.startsWith("_")));
  ok("decisions is under semantic", Boolean(doc.namespaces?.semantic?.children?.decisions));
}

console.log(fail === 0 ? "\nSPIKE PASS" : `\nSPIKE FAIL (${fail})`);
process.exit(fail === 0 ? 0 : 1);
