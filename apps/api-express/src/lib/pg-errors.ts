import { type AppError, ConflictError } from '../common/errors.js';

function getPgCode(err: unknown): string | undefined {
  const source = err instanceof Error && err.cause ? err.cause : err;
  if (
    typeof source === 'object' &&
    source !== null &&
    'code' in source &&
    typeof source.code === 'string'
  ) {
    return source.code;
  }
  return undefined;
}

export function fromPgError(err: unknown): AppError | null {
  switch (getPgCode(err)) {
    case '23505':
      return new ConflictError('Resource already exists');
    case '23503':
      return new ConflictError('Operation conflicts with related records');
    default:
      return null;
  }
}
