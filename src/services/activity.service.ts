import { prisma } from "../config/prisma.js";
import type { TaskInput } from "./task.service.js";

type OldTask = { title: string; status: string; assignee_id: number | null; due_date: Date | null };

const day = (date: Date | null) => date?.toISOString().slice(0, 10) ?? "none";

// compares the old task with the new values
export function describeChanges(old: OldTask, data: TaskInput) {
  const changes: string[] = [];
  if (data.title !== undefined && data.title !== old.title)
    changes.push(`title changed from "${old.title}" to "${data.title}"`);
  if (data.status !== undefined && data.status !== old.status)
    changes.push(`status changed from ${old.status} to ${data.status}`);
  if (data.assignee_id !== undefined && data.assignee_id !== old.assignee_id)
    changes.push(`assignee ID changed from ${old.assignee_id ?? "none"} to ${data.assignee_id ?? "none"}`);
  if (data.due_date !== undefined && day(data.due_date) !== day(old.due_date))
    changes.push(`due date changed from ${day(old.due_date)} to ${day(data.due_date)}`);
  return changes;
}

export function listActivities(taskId: number) {
  return prisma.activities.findMany({
    where: { task_id: taskId },
    include: { users: { select: { name: true } } },
    orderBy: { id: "asc" },
  });
}