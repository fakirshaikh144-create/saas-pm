import type { Request, Response, NextFunction } from "express";
import * as organizationService from "../services/organization.service.js";
import { AppError } from "../utils/AppError.js";

export function requireRole(...allowed: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");

    const role = await organizationService.getRole(id, res.locals.userId);
    if (!role || !allowed.includes(role)) throw new AppError(403, "not allowed");

        res.locals.role = role;

    next();
  };
}