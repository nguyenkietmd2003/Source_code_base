import type { DomainErrorKind } from "#/shared/domain/domain-error.ts";

const STATUS_BY_KIND: Record<DomainErrorKind, number> = {
  validation: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  business_rule: 422,
  too_many_requests: 429,
  unavailable: 503,
};

export function toHttpStatus(kind: DomainErrorKind): number {
  return STATUS_BY_KIND[kind];
}
