import { writeFileSync } from "node:fs";
import { buildOpenApiDocument } from "#/bootstrap/openapi.ts";

const OUTPUT_FILE = "openapi.json";

writeFileSync(OUTPUT_FILE, `${JSON.stringify(buildOpenApiDocument(), null, 2)}\n`);
process.stdout.write(`Wrote ${OUTPUT_FILE}\n`);
