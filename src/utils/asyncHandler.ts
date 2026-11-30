import type { NextFunction, RequestHandler, Response } from "express";

export function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req, res: Response, next: NextFunction) => {
    void Promise.resolve(fn(req, res, next)).catch(next);
  };
}
