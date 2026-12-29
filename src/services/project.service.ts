import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

export function createProject(organizationId: number, name: string) {
  return prisma.projects.create({ data: { organization_id: organizationId, name } });
}

export function listProjects(organizationId: number) {
  return prisma.projects.findMany({
    where: { organization_id: organizationId },
    orderBy: { id: "asc" },
  });
}

// Stops one company from reaching another company's project
export async function requireProject(organizationId: number, projectId: number) {
  const project = await prisma.projects.findFirst({
    where: { id: projectId, organization_id: organizationId },
  });
  if (!project) throw new AppError(404, "project not found");
}