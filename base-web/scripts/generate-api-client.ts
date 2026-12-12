import { writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const DEFAULT_SOURCE = "../base-api/openapi.json";
const OUTPUT_FILE = "src/shared/lib/api/schema.d.ts";

const source = process.env.OPENAPI_SOURCE ?? DEFAULT_SOURCE;
const sourceUrl = /^https?:\/\//.test(source)
  ? new URL(source)
  : pathToFileURL(path.resolve(source));

const ast = await openapiTS(sourceUrl);
writeFileSync(OUTPUT_FILE, astToString(ast));
process.stdout.write(`Generated ${OUTPUT_FILE} from ${source}\n`);
