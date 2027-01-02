import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";
import multer from "multer";

// All errors end up here
export function errorHandler(error: any, req: Request, res: Response, next: NextFunction) {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (error.type === "entity.parse.failed") {
    res.status(400).json({ error: "invalid JSON" });
    return;
  }

    if (error instanceof multer.MulterError) {
    res.status(400).json({ error: error.message });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "something went wrong" });
}