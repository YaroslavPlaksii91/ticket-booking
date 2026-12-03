import { AppError, ConflictError, NotFoundError } from '../common/errors.js';
import { Prisma } from '../generated/prisma/client.js';

export function fromPrismaError(err: unknown): AppError | null {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError)) return null;

  switch (err.code) {
    case 'P2002':
      return new ConflictError('Resource already exists');
    case 'P2003':
      return new ConflictError('Operation conflicts with related records');
    case 'P2025':
      return new NotFoundError();
    default:
      return null;
  }
}
