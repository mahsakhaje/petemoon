import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Validation error',
      errors: err.issues.map((e) => ({ path: e.path.join('.'), message: e.message })),
    });
    return;
  }

  if ((err as { type?: string })?.type === 'entity.too.large') {
    res.status(413).json({ message: 'File is too large' });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
}
