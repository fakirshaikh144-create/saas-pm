import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { AppError } from "../utils/AppError.js";

export const UPLOAD_DIR = path.resolve("uploads");

const types: Record<string, string> = {
  "image/png": ".png", "image/jpeg": ".jpg", "application/pdf": ".pdf", "text/plain": ".txt",
};

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // a random name stops overwriting and dangerous filenames
    filename: (req, file, cb) => cb(null, randomUUID() + types[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (types[file.mimetype]) cb(null, true);
    else cb(new AppError(400, "only PNG, JPG, PDF or TXT files"));
  },
});