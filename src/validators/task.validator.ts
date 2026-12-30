import { z } from "zod";

// "coerce" turns text like "5" into the number 5
const id = z.coerce.number().int().min(1).max(2147483647);

export const taskQuerySchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  assigneeId: id.optional(),
  search: z.string().max(100).optional(),
  sort: z.enum(["id", "title", "due_date", "created_at"]).default("id"),
  order: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

// TypeScript builds the type from the schema
export type TaskQuery = z.infer<typeof taskQuerySchema>;