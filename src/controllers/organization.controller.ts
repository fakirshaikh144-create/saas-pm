import type { Request, Response } from "express";
import * as organizationService from "../services/organization.service.js";
import { AppError } from "../utils/AppError.js";

export async function create(req: Request, res: Response) {
  const { name } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) throw new AppError(400, "name is required");

  const organization = await organizationService.createOrganization(name.trim(), res.locals.userId);
  res.status(201).json(organization);
}

export async function addMember(req: Request, res: Response) {
  const { email, role } = req.body ?? {};
  if (typeof email !== "string" || !["ADMIN", "MANAGER", "EMPLOYEE"].includes(role)) {
    throw new AppError(400, "email and a valid role are required");
  }

  await organizationService.addMember(Number(req.params.id), email, role);
  res.status(201).json({ message: "member added" });
}

export async function getMembers(req: Request, res: Response) {
  const members = await organizationService.getMembers(Number(req.params.id));
  res.status(200).json(members);
}