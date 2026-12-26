import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && !["sw.js", "index.html"].includes(x.name))
  .map((x) => join(x.parentPath, x.name).replaceAll("\\", "/").slice(5));
const hash = createHash("sha256");
const template = readFileSync("scripts/sw.js", "utf8");
for (const f of ["index.html", ...files])
  hash.update(f).update(readFileSync("dist/" + f));
const id = hash.update(template).digest("hex").slice(0, 12);
writeFileSync(
  "dist/sw.js",
  'const version="' +
    id +
    '", files=' +
    JSON.stringify(["./", ...files]) +
    ";\n" +
    template,
);
