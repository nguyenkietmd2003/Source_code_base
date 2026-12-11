export type DomainErrorKind =
  | "validation"
  | "not_found"
  | "conflict"
  | "unauthorized"
  | "forbidden"
  | "business_rule"
  | "too_many_requests"
  | "unavailable";

export type DomainErrorOptions = {
  details?: readonly unknown[];
  cause?: unknown;
};

export class DomainError extends Error {
  readonly code: string;
  readonly kind: DomainErrorKind;
  readonly details: readonly unknown[];

  constructor(
    code: string,
    kind: DomainErrorKind,
    message: string,
    options: DomainErrorOptions = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "DomainError";
    this.code = code;
    this.kind = kind;
    this.details = options.details ?? [];
  }
}
