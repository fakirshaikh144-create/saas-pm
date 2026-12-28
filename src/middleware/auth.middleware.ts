import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  try {
    const payload = jwt.verify(token ?? "", JWT_SECRET) as jwt.JwtPayload;
    res.locals.userId = Number(payload.sub);
  } catch {
    throw new AppError(401, "please log in");
  }

  next();
}