import type { Request, Response } from "express";
import * as projectService from "../services/project.service.js";
import { AppError } from "../utils/AppError.js";

export async function create(req: Request, res: Response) {
  const { name } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) throw new AppError(400, "name is required");

  const project = await projectService.createProject(Number(req.params.id), name.trim());
  res.status(201).json(project);
}

export async function list(req: Request, res: Response) {
  res.json(await projectService.listProjects(Number(req.params.id)));
}