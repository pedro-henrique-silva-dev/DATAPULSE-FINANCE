import { query, withTransaction } from '../db/pool.js';

export const authRepository = {
  async findUserByEmail(email) {
    const { rows } = await query(
      `SELECT u.*, o.name AS organization_name, o.slug AS organization_slug, o.plan AS organization_plan
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       WHERE u.email = $1`,
      [email]
    );
    return rows[0] || null;
  },

  async findUserById(id) {
    const { rows } = await query(
      `SELECT u.id, u.organization_id, u.name, u.email, u.role, u.status, u.avatar_color, u.last_login_at, u.created_at,
              o.name AS organization_name, o.slug AS organization_slug, o.plan AS organization_plan
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       WHERE u.id = $1`,
      [id]
    );
    return rows[0] || null;
  },

  async createOrganizationWithAdmin({ organizationName, slug, name, email, passwordHash }) {
    return withTransaction(async (client) => {
      const { rows: [org] } = await client.query(
        `INSERT INTO organizations (name, slug, plan)
         VALUES ($1, $2, 'enterprise')
         RETURNING *`,
        [organizationName, slug]
      );

      const { rows: [user] } = await client.query(
        `INSERT INTO users (organization_id, name, email, password_hash, role, status, avatar_color)
         VALUES ($1, $2, $3, $4, 'admin', 'active', '#6366F1')
         RETURNING id, organization_id, name, email, role, status, avatar_color, created_at`,
        [org.id, name, email, passwordHash]
      );

      return {
        ...user,
        organization_name: org.name,
        organization_slug: org.slug,
        organization_plan: org.plan,
      };
    });
  },

  async updateLastLogin(userId) {
    await query('UPDATE users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1', [userId]);
  },

  async updateProfile(userId, { name, avatarColor }) {
    const { rows } = await query(
      `UPDATE users
       SET name = COALESCE($2, name),
           avatar_color = COALESCE($3, avatar_color),
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, organization_id, name, email, role, status, avatar_color`,
      [userId, name ?? null, avatarColor ?? null]
    );
    return rows[0] || null;
  },

  async updatePassword(userId, passwordHash) {
    await query('UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1', [
      userId,
      passwordHash,
    ]);
  },
};
