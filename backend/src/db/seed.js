import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { query, closePool } from './pool.js';
import { runMigrations } from './migrate.js';

export async function seedDatabase() {
  const { rows: existingOrgs } = await query('SELECT id FROM organizations LIMIT 1');
  if (existingOrgs.length > 0) {
    return { seeded: false };
  }

  const { rows: [org] } = await query(
    `INSERT INTO organizations (name, slug, plan)
     VALUES ($1, $2, $3)
     RETURNING *`,
    ['Data Plus Enterprise', 'data-plus-enterprise', 'enterprise']
  );

  const adminHash = await bcrypt.hash('Admin@123', 10);
  const analystHash = await bcrypt.hash('Analyst@123', 10);
  const viewerHash = await bcrypt.hash('Viewer@123', 10);

  const { rows: [admin] } = await query(
    `INSERT INTO users (organization_id, name, email, password_hash, role, status, avatar_color)
     VALUES ($1, $2, $3, $4, 'admin', 'active', '#6366F1')
     RETURNING id, name, email, role`,
    [org.id, 'Lucas Almeida', 'admin@dataplus.io', adminHash]
  );

  const { rows: [analyst] } = await query(
    `INSERT INTO users (organization_id, name, email, password_hash, role, status, avatar_color)
     VALUES ($1, $2, $3, $4, 'analyst', 'active', '#10B981')
     RETURNING id, name, email, role`,
    [org.id, 'Mariana Costa', 'analyst@dataplus.io', analystHash]
  );

  const { rows: [viewer] } = await query(
    `INSERT INTO users (organization_id, name, email, password_hash, role, status, avatar_color)
     VALUES ($1, $2, $3, $4, 'viewer', 'active', '#F59E0B')
     RETURNING id, name, email, role`,
    [org.id, 'Rafael Mendes', 'viewer@dataplus.io', viewerHash]
  );

  const datasetsInput = [
    {
      name: 'Receita Recorrente B2B (ARR)',
      description: 'Contratos enterprise, renovações e expansões de assinatura SaaS.',
      category: 'Financeiro',
      source_type: 'api',
      created_by: admin.id,
    },
    {
      name: 'Infraestrutura Cloud & FinOps',
      description: 'Monitoramento de custos de clusters Kubernetes, bancos PostgreSQL e storage.',
      category: 'Operações',
      source_type: 'warehouse',
      created_by: analyst.id,
    },
    {
      name: 'Pipeline Comercial & Conversão',
      description: 'Oportunidades qualificadas, fechamentos e ticket médio por região.',
      category: 'Vendas',
      source_type: 'csv_import',
      created_by: analyst.id,
    },
    {
      name: 'Aquisição & Retenção de Clientes',
      description: 'Investimento em canais digitais, CAC, LTV e campanhas de expansão.',
      category: 'Marketing',
      source_type: 'manual',
      created_by: admin.id,
    },
  ];

  const datasets = [];
  for (const ds of datasetsInput) {
    const { rows: [inserted] } = await query(
      `INSERT INTO datasets (organization_id, name, description, category, source_type, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [org.id, ds.name, ds.description, ds.category, ds.source_type, ds.created_by]
    );
    datasets.push(inserted);
  }

  const regions = ['Brasil - Sudeste', 'Brasil - Sul', 'América Latina', 'América do Norte', 'Europa'];
  const statuses = ['completed', 'active', 'pending', 'completed', 'active', 'archived'];
  const sampleTitles = [
    ['Assinatura Enterprise Anual', 'Financeiro', 0],
    ['Renovação Plano Growth', 'Financeiro', 0],
    ['Cluster EKS Produção', 'Operações', 1],
    ['Banco PostgreSQL Gerenciado', 'Operações', 1],
    ['Fechamento Conta Estratégica', 'Vendas', 2],
    ['Expansão Licenças Corporativas', 'Vendas', 2],
    ['Campanha LinkedIn B2B', 'Marketing', 3],
    ['Programa Parceiros SaaS', 'Marketing', 3],
  ];

  const now = new Date();
  for (let i = 0; i < 42; i += 1) {
    const template = sampleTitles[i % sampleTitles.length];
    const dataset = datasets[template[2]];
    const monthsAgo = Math.floor(i / 7);
    const day = ((i * 5) % 26) + 1;
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, day));
    const recordedAt = d.toISOString().slice(0, 10);

    const baseAmount = 4200 + ((i * 1375) % 38000);
    const quantity = 1 + (i % 18);
    const status = statuses[i % statuses.length];
    const region = regions[i % regions.length];
    const creator = i % 2 === 0 ? admin.id : analyst.id;

    await query(
      `INSERT INTO records (
        organization_id, dataset_id, title, category, status, amount, quantity, region, recorded_at, metadata, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        org.id,
        dataset.id,
        `${template[0]} #${100 + i}`,
        template[1],
        status,
        baseAmount.toFixed(2),
        quantity,
        region,
        recordedAt,
        JSON.stringify({ quarter: `Q${Math.floor(d.getUTCMonth() / 3) + 1}`, priority: i % 3 === 0 ? 'high' : 'normal' }),
        creator,
      ]
    );
  }

  await query(
    `INSERT INTO reports (organization_id, title, description, filters, created_by)
     VALUES
      ($1, 'Fechamento Financeiro Consolidado', 'Visão executiva de registros financeiros concluídos e ativos.', '{"category":"Financeiro","status":"completed"}'::jsonb, $2),
      ($1, 'Auditoria de Custos Cloud', 'Monitoramento de operações e infraestrutura por região.', '{"category":"Operações"}'::jsonb, $3)`,
    [org.id, admin.id, analyst.id]
  );

  await query(
    `INSERT INTO audit_logs (organization_id, user_id, action, entity_type, entity_id, details, ip_address)
     VALUES
      ($1, $2, 'SEED_INITIALIZED', 'organization', $1, '{"datasets":4,"records":42}'::jsonb, '127.0.0.1'),
      ($1, $3, 'DATASET_CREATED', 'dataset', $4, '{"name":"Pipeline Comercial & Conversão"}'::jsonb, '127.0.0.1')`,
    [org.id, admin.id, analyst.id, datasets[2].id]
  );

  return { seeded: true, users: [admin, analyst, viewer] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations()
    .then(() => seedDatabase())
    .then((res) => {
      console.log('[Seed]', res.seeded ? 'Database seeded successfully.' : 'Database already populated.');
      return closePool();
    })
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
