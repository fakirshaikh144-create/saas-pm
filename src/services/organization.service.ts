import { pool } from "../config/db.js";

export async function getMembers(organizationId: number) {
  const result = await pool.query(
    `SELECT u.name, m.role
     FROM memberships m
     JOIN users u ON u.id = m.user_id
     WHERE m.organization_id = $1`,
    [organizationId]
  );
  return result.rows;
}