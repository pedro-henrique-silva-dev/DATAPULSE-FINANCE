import { query } from '../db/pool.js';

const SORT_COLUMNS = {
  recorded_at: 'r.recorded_at',
  amount: 'r.amount',
  quantity: 'r.quantity',
  title: 'r.title',
  created_at: 'r.created_at',
};

function buildFilters(organizationId, filters) {
  const conditions = ['r.organization_id = $1'];
  const params = [organizationId];

  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(`(r.title ILIKE $${params.length} OR r.category ILIKE $${params.length} OR r.region ILIKE $${params.length})`);
  }
  if (filters.datasetId) {
    params.push(filters.datasetId);
    conditions.push(`r.dataset_id = $${params.length}`);
  }
  if (filters.category) {
    params.push(filters.category);
    conditions.push(`r.category = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`r.status = $${params.length}`);
  }
  if (filters.region) {
    params.push(filters.region);
    conditions.push(`r.region = $${params.length}`);
  }
  if (filters.startDate) {
    params.push(filters.startDate);
    conditions.push(`r.recorded_at >= $${params.length}`);
  }
  if (filters.endDate) {
    params.push(filters.endDate);
    conditions.push(`r.recorded_at <= $${params.length}`);
  }

  return {
    whereClause: conditions.join(' AND '),
    params,
  };
}

export const recordRepository = {
  async findAll(organizationId, filters) {
    const { whereClause, params } = buildFilters(organizationId, filters);
    const sortCol = SORT_COLUMNS[filters.sortBy] || 'r.recorded_at';
    const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    const countResult = await query(
      `SELECT COUNT(*)::int AS total FROM records r WHERE ${whereClause}`,
      params
    );
    const total = countResult.rows[0]?.total || 0;

    const dataParams = [...params, limit, offset];
    const { rows } = await query(
      `SELECT r.*, d.name AS dataset_name, u.name AS creator_name
       FROM records r
       JOIN datasets d ON d.id = r.dataset_id
       LEFT JOIN users u ON u.id = r.created_by
       WHERE ${whereClause}
       ORDER BY ${sortCol} ${sortOrder}, r.id DESC
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    return {
      items: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async findAllForExport(organizationId, filters) {
    const { whereClause, params } = buildFilters(organizationId, filters);
    const { rows } = await query(
      `SELECT r.id, r.title, d.name AS dataset_name, r.category, r.status,
              r.amount, r.quantity, r.region, TO_CHAR(r.recorded_at, 'YYYY-MM-DD') AS recorded_at
       FROM records r
       JOIN datasets d ON d.id = r.dataset_id
       WHERE ${whereClause}
       ORDER BY r.recorded_at DESC, r.id DESC
       LIMIT 5000`,
      params
    );
    return rows;
  },

  async findByIdAndOrg(id, organizationId) {
    const { rows } = await query(
      `SELECT r.*, d.name AS dataset_name
       FROM records r
       JOIN datasets d ON d.id = r.dataset_id
       WHERE r.id = $1 AND r.organization_id = $2`,
      [id, organizationId]
    );
    return rows[0] || null;
  },

  async create({
    organizationId,
    datasetId,
    title,
    category,
    status,
    amount,
    quantity,
    region,
    recordedAt,
    metadata,
    createdBy,
  }) {
    const { rows } = await query(
      `INSERT INTO records (
        organization_id, dataset_id, title, category, status, amount, quantity, region, recorded_at, metadata, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9::date, CURRENT_DATE), $10, $11)
      RETURNING *`,
      [
        organizationId,
        datasetId,
        title,
        category,
        status,
        amount,
        quantity,
        region,
        recordedAt || null,
        JSON.stringify(metadata || {}),
        createdBy,
      ]
    );
    return rows[0];
  },

  async update(id, organizationId, data) {
    const { rows } = await query(
      `UPDATE records
       SET dataset_id = COALESCE($3, dataset_id),
           title = COALESCE($4, title),
           category = COALESCE($5, category),
           status = COALESCE($6, status),
           amount = COALESCE($7, amount),
           quantity = COALESCE($8, quantity),
           region = COALESCE($9, region),
           recorded_at = COALESCE($10::date, recorded_at),
           metadata = COALESCE($11, metadata),
           updated_at = NOW()
       WHERE id = $1 AND organization_id = $2
       RETURNING *`,
      [
        id,
        organizationId,
        data.datasetId ?? null,
        data.title ?? null,
        data.category ?? null,
        data.status ?? null,
        data.amount ?? null,
        data.quantity ?? null,
        data.region ?? null,
        data.recordedAt ?? null,
        data.metadata ? JSON.stringify(data.metadata) : null,
      ]
    );
    return rows[0] || null;
  },

  async remove(id, organizationId) {
    const { rows } = await query(
      'DELETE FROM records WHERE id = $1 AND organization_id = $2 RETURNING id, title',
      [id, organizationId]
    );
    return rows[0] || null;
  },
};
