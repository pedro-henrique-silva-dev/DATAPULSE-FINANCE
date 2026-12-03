import { query } from '../db/pool.js';

export const auditRepository = {
  async create({ organizationId, userId, action, entityType, entityId = null, details = {}, ipAddress = null }) {
    const { rows } = await query(
      `INSERT INTO audit_logs (organization_id, user_id, action, entity_type, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [organizationId, userId, action, entityType, entityId, JSON.stringify(details), ipAddress]
    );
    return rows[0];
  },

  async findByOrganization(organizationId, { limit = 50, offset = 0 } = {}) {
    const { rows } = await query(
      `SELECT al.id, al.action, al.entity_type, al.entity_id, al.details, al.ip_address, al.created_at,
              u.name AS user_name, u.email AS user_email, u.role AS user_role
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
       WHERE al.organization_id = $1
       ORDER BY al.created_at DESC
       LIMIT $2 OFFSET $3`,
      [organizationId, limit, offset]
    );
    return rows;
  },
};
