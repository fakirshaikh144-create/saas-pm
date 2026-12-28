import { pool } from "../config/db.js";
import { AppError } from "../utils/AppError.js";

export async function createOrganization(name: string, userId: number) {
  const client = await pool.connect(); // one connection for the transaction
  try {
    await client.query("BEGIN");
    const result = await client.query(
      "INSERT INTO organizations (name) VALUES ($1) RETURNING id, name",
      [name]
    );
    await client.query(
      "INSERT INTO memberships (organization_id, user_id, role) VALUES ($1, $2, 'ADMIN')",
      [result.rows[0].id, userId]
    );
    await client.query("COMMIT"); // save both
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK"); // undo both
    throw error;
  } finally {
    client.release(); // return the connection
  }
}

export async function getRole(organizationId: number, userId: number) {
  const result = await pool.query(
    "SELECT role FROM memberships WHERE organization_id = $1 AND user_id = $2",
    [organizationId, userId]
  );
  return result.rows[0]?.role as string | undefined;
}

export async function addMember(organizationId: number, email: string, role: string) {
  const user = await pool.query("SELECT id FROM users WHERE email = $1", [email.toLowerCase()]);
  if (!user.rows[0]) throw new AppError(404, "no user with that email");

  try {
    await pool.query(
      "INSERT INTO memberships (organization_id, user_id, role) VALUES ($1, $2, $3)",
      [organizationId, user.rows[0].id, role]
    );
  } catch (error: any) {
    if (error.code === "23505") throw new AppError(409, "already a member");
    throw error;
  }
}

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