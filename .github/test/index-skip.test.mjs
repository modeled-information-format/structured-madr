// The MIF gate does not read a folder index (README.md) as a record.
// Run: node .github/test/index-skip.test.mjs
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const validator = join(root, ".github", "bin", "mif-validate.js");
const config = join(root, ".github", "config.yml");
const record = join(root, "examples", "0001-use-rust-implementation-language.md");

const run = (dir) =>
  spawnSync(process.execPath, [validator, "--path", dir, "--config", config], { cwd: root, encoding: "utf8" });

let fail = 0;
const ok = (name, cond, detail = "") => {
  console.log(`  ${cond ? "ok  " : "FAIL"} ${name}`);
  if (!cond) { fail++; if (detail) console.log(detail); }
};

const dir = mkdtempSync(join(tmpdir(), "smadr-index-"));
try {
  writeFileSync(join(dir, "README.md"), "# Decision records\n\nAn index, not a record.\n");

  // Only an index: the gate still refuses to pass on no records.
  const empty = run(dir);
  ok("a folder with only README.md fails closed", empty.status === 1 && empty.stdout.includes("0 ADR(s)"), empty.stdout);

  // One record beside the index: one record counted, exit 0.
  copyFileSync(record, join(dir, "0001-use-rust-implementation-language.md"));
  const one = run(dir);
  ok("one record beside README.md: one counted", one.stdout.includes("1 ADR(s)"), one.stdout);
  ok("one record beside README.md: passes", one.status === 0 && one.stdout.includes("MIF: 1 passed, 0 failed"), one.stdout);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (fail) { console.log(`\nINDEX SKIP FAIL (${fail})`); process.exit(1); }
console.log("\nINDEX SKIP PASS");
