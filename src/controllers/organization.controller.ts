import type { Request, Response } from "express";
import * as organizationService from "../services/organization.service.js";
import { AppError } from "../utils/AppError.js";

export async function getMembers(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");

  const members = await organizationService.getMembers(id);
  res.status(200).json(members);
}