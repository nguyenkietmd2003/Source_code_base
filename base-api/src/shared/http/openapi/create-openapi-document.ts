import { createDocument, type ZodOpenApiPathsObject } from "zod-openapi";

export type OpenApiDocument = ReturnType<typeof createDocument>;

export type OpenApiInfo = {
  title: string;
  version: string;
};

export function createOpenApiDocument(
  info: OpenApiInfo,
  pathGroups: readonly ZodOpenApiPathsObject[],
): OpenApiDocument {
  const paths = pathGroups.reduce<ZodOpenApiPathsObject>(
    (merged, group) => ({ ...merged, ...group }),
    {},
  );
  return createDocument({ openapi: "3.1.0", info, paths });
}
