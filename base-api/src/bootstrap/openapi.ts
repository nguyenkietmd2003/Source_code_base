import { healthOpenApiPaths } from "#/shared/http/health.schemas.ts";
import {
  createOpenApiDocument,
  type OpenApiDocument,
} from "#/shared/http/openapi/create-openapi-document.ts";

export function buildOpenApiDocument(): OpenApiDocument {
  return createOpenApiDocument({ title: "base-api", version: "0.1.0" }, [healthOpenApiPaths]);
}
