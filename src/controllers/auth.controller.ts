import type { Request, Response } from "express";
import * as authService from "../services/auth.service.js";
import { AppError } from "../utils/AppError.js";

export async function signup(req: Request, res: Response) {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== "string" || typeof email !== "string" ||
      typeof password !== "string" || !name || !email ||
      password.length < 8 || password.length > 72) {
    throw new AppError(400, "name, email and password (8-72 characters) are required");
  }

  const user = await authService.signup(name, email, password);
  res.status(201).json(user);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError(400, "email and password are required");
  }

  const token = await authService.login(email, password);
  res.status(200).json({ token });
}

export async function me(req: Request, res: Response) {
  const user = await authService.getUser(res.locals.userId);
  res.status(200).json(user);
}