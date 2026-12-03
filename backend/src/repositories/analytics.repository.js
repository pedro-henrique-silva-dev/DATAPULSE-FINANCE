import { query } from '../db/pool.js';

export const analyticsRepository = {
  async getSummary(organizationId) {
    const { rows: [totals] } = await query(
      `SELECT
         COUNT(*)::int AS total_records,
         COALESCE(SUM(amount), 0)::numeric(14,2) AS total_revenue,
         COALESCE(AVG(amount), 0)::numeric(14,2) AS avg_ticket,
         COALESCE(SUM(quantity), 0)::int AS total_quantity,
         COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_records,
         COUNT(*) FILTER (WHERE status = 'active')::int AS active_records
       FROM records
       WHERE organization_id = $1`,
      [organizationId]
    );

    const { rows: [datasetsCount] } = await query(
      'SELECT COUNT(*)::int AS total_datasets FROM datasets WHERE organization_id = $1',
      [organizationId]
    );

    const { rows: [usersCount] } = await query(
      "SELECT COUNT(*)::int AS active_users FROM users WHERE organization_id = $1 AND status = 'active'",
      [organizationId]
    );

    const { rows: monthly } = await query(
      `SELECT
         TO_CHAR(DATE_TRUNC('month', recorded_at), 'YYYY-MM') AS month,
         COALESCE(SUM(amount), 0)::numeric(14,2) AS revenue,
         COUNT(*)::int AS records_count,
         COALESCE(SUM(quantity), 0)::int AS quantity
       FROM records
       WHERE organization_id = $1
       GROUP BY DATE_TRUNC('month', recorded_at)
       ORDER BY DATE_TRUNC('month', recorded_at) ASC
       LIMIT 12`,
      [organizationId]
    );

    const { rows: byCategory } = await query(
      `SELECT
         category,
         COUNT(*)::int AS count,
         COALESCE(SUM(amount), 0)::numeric(14,2) AS revenue
       FROM records
       WHERE organization_id = $1
       GROUP BY category
       ORDER BY revenue DESC`,
      [organizationId]
    );

    const { rows: byStatus } = await query(
      `SELECT
         status,
         COUNT(*)::int AS count,
         COALESCE(SUM(amount), 0)::numeric(14,2) AS revenue
       FROM records
       WHERE organization_id = $1
       GROUP BY status
       ORDER BY count DESC`,
      [organizationId]
    );

    const { rows: byRegion } = await query(
      `SELECT
         region,
         COUNT(*)::int AS count,
         COALESCE(SUM(amount), 0)::numeric(14,2) AS revenue
       FROM records
       WHERE organization_id = $1
       GROUP BY region
       ORDER BY revenue DESC
       LIMIT 6`,
      [organizationId]
    );

    // Compute month-over-month revenue growth if >= 2 months exist
    let revenueGrowthPct = 0;
    if (monthly.length >= 2) {
      const prev = Number(monthly[monthly.length - 2].revenue);
      const curr = Number(monthly[monthly.length - 1].revenue);
      if (prev > 0) {
        revenueGrowthPct = Number((((curr - prev) / prev) * 100).toFixed(1));
      }
    }

    return {
      kpis: {
        totalRevenue: Number(totals.total_revenue),
        totalRecords: totals.total_records,
        avgTicket: Number(totals.avg_ticket),
        totalQuantity: totals.total_quantity,
        completedRecords: totals.completed_records,
        activeRecords: totals.active_records,
        totalDatasets: datasetsCount.total_datasets,
        activeUsers: usersCount.active_users,
        revenueGrowthPct,
      },
      monthly: monthly.map((m) => ({
        month: m.month,
        revenue: Number(m.revenue),
        recordsCount: m.records_count,
        quantity: m.quantity,
      })),
      byCategory: byCategory.map((c) => ({
        category: c.category,
        count: c.count,
        revenue: Number(c.revenue),
      })),
      byStatus: byStatus.map((s) => ({
        status: s.status,
        count: s.count,
        revenue: Number(s.revenue),
      })),
      byRegion: byRegion.map((r) => ({
        region: r.region,
        count: r.count,
        revenue: Number(r.revenue),
      })),
    };
  },
};
