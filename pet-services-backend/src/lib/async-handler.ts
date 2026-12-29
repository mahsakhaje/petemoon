import { NextFunction, Request, RequestHandler, Response } from 'express';

// Express 4 does not forward rejected promises to the error middleware by itself.
export function asyncHandler<T extends Request>(
  handler: (req: T, res: Response) => Promise<void>
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req as T, res).catch(next);
  };
}
