import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ChartDataService {
  /**
   * Dados para gráfico de crescimento de membros
   */
  static async getMembersGrowthChart(
    schema: string,
    churchId: number,
    months: number = 12
  ) {
    const prismaWithSchema = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ args, query }) {
            const [, result] = await prisma.$transaction([
              prisma.$executeRawUnsafe(`SET search_path TO "${schema}"`),
              query(args),
            ]);
            return result;
          },
        },
      },
    });

    const data = await prismaWithSchema.$queryRaw<any[]>`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', data_cadastro), 'YYYY-MM') as mes,
        COUNT(*)::INT as novos_membros,
        SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', data_cadastro))::INT as total_acumulado
      FROM members
      WHERE church_id = ${churchId}
        AND data_cadastro >= NOW() - INTERVAL '${months} months'
      GROUP BY DATE_TRUNC('month', data_cadastro)
      ORDER BY mes ASC
    `;

    return {
      labels: data.map(d => d.mes),
      datasets: [
        {
          label: 'Novos Membros',
          data: data.map(d => d.novos_membros),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        },
        {
          label: 'Total Acumulado',
          data: data.map(d => d.total_acumulado),
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Dados para gráfico financeiro (entradas vs saídas)
   */
  static async getFinancialChart(
    schema: string,
    churchId: number,
    months: number = 12
  ) {
    const prismaWithSchema = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ args, query }) {
            const [, result] = await prisma.$transaction([
              prisma.$executeRawUnsafe(`SET search_path TO "${schema}"`),
              query(args),
            ]);
            return result;
          },
        },
      },
    });

    const data = await prismaWithSchema.$queryRaw<any[]>`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', data), 'YYYY-MM') as mes,
        SUM(CASE WHEN tipo = 'entrada' THEN valor ELSE 0 END) as entradas,
        SUM(CASE WHEN tipo = 'saida' THEN valor ELSE 0 END) as saidas,
        SUM(CASE WHEN tipo = 'entrada' THEN valor ELSE -valor END) as saldo
      FROM transactions
      WHERE church_id = ${churchId}
        AND data >= NOW() - INTERVAL '${months} months'
      GROUP BY DATE_TRUNC('month', data)
      ORDER BY mes ASC
    `;

    return {
      labels: data.map(d => d.mes),
      datasets: [
        {
          label: 'Entradas',
          data: data.map(d => Number(d.entradas)),
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2
        },
        {
          label: 'Saídas',
          data: data.map(d => Number(d.saidas)),
          backgroundColor: 'rgba(239, 68, 68, 0.5)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 2
        },
        {
          label: 'Saldo',
          data: data.map(d => Number(d.saldo)),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2,
          type: 'line'
        }
      ]
    };
  }

  /**
   * Dados para gráfico de distribuição por categoria financeira
   */
  static async getFinancialCategoriesChart(
    schema: string,
    churchId: number,
    tipo: 'entrada' | 'saida'
  ) {
    const prismaWithSchema = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ args, query }) {
            const [, result] = await prisma.$transaction([
              prisma.$executeRawUnsafe(`SET search_path TO "${schema}"`),
              query(args),
            ]);
            return result;
          },
        },
      },
    });

    const data = await prismaWithSchema.$queryRaw<any[]>`
      SELECT 
        categoria,
        SUM(valor) as total,
        COUNT(*)::INT as quantidade
      FROM transactions
      WHERE church_id = ${churchId}
        AND tipo = ${tipo}
        AND data >= NOW() - INTERVAL '12 months'
      GROUP BY categoria
      ORDER BY total DESC
      LIMIT 10
    `;

    // Cores para o gráfico de pizza
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
      '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
    ];

    return {
      labels: data.map(d => d.categoria),
      datasets: [
        {
          data: data.map(d => Number(d.total)),
          backgroundColor: colors,
          borderColor: '#FFFFFF',
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Dados para gráfico de presença em eventos
   */
  static async getEventsAttendanceChart(
    schema: string,
    churchId: number,
    months: number = 6
  ) {
    const prismaWithSchema = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ args, query }) {
            const [, result] = await prisma.$transaction([
              prisma.$executeRawUnsafe(`SET search_path TO "${schema}"`),
              query(args),
            ]);
            return result;
          },
        },
      },
    });

    const data = await prismaWithSchema.$queryRaw<any[]>`
      SELECT 
        e.titulo as evento,
        TO_CHAR(e.data_inicio, 'DD/MM') as data,
        COUNT(DISTINCT ep.membro_id)::INT as inscritos,
        COUNT(DISTINCT CASE WHEN ep.status = 'attended' THEN ep.membro_id END)::INT as presentes,
        CASE 
          WHEN COUNT(DISTINCT ep.membro_id) > 0 
          THEN ROUND(100.0 * COUNT(DISTINCT CASE WHEN ep.status = 'attended' THEN ep.membro_id END) / COUNT(DISTINCT ep.membro_id), 1)
          ELSE 0 
        END as taxa_presenca
      FROM events e
      LEFT JOIN event_participants ep ON ep.event_id = e.id
      WHERE e.church_id = ${churchId}
        AND e.data_inicio >= NOW() - INTERVAL '${months} months'
      GROUP BY e.id, e.titulo, e.data_inicio
      ORDER BY e.data_inicio DESC
      LIMIT 10
    `;

    return {
      labels: data.map(d => `${d.evento} (${d.data})`),
      datasets: [
        {
          label: 'Inscritos',
          data: data.map(d => d.inscritos),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        },
        {
          label: 'Presentes',
          data: data.map(d => d.presentes),
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Dados para gráfico de performance de sermões
   */
  static async getSermonsPerformanceChart(
    schema: string,
    churchId: number,
    limit: number = 10
  ) {
    const prismaWithSchema = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ args, query }) {
            const [, result] = await prisma.$transaction([
              prisma.$executeRawUnsafe(`SET search_path TO "${schema}"`),
              query(args),
            ]);
            return result;
          },
        },
      },
    });

    const data = await prismaWithSchema.$queryRaw<any[]>`
      SELECT 
        titulo,
        pregador,
        visualizacoes,
        downloads,
        (visualizacoes + downloads * 2) as score_popularidade
      FROM sermoes
      WHERE church_id = ${churchId}
        AND publico = TRUE
      ORDER BY score_popularidade DESC
      LIMIT ${limit}
    `;

    return {
      labels: data.map(d => d.titulo.substring(0, 30) + '...'),
      datasets: [
        {
          label: 'Visualizações',
          data: data.map(d => d.visualizacoes),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        },
        {
          label: 'Downloads',
          data: data.map(d => d.downloads),
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Dados para gráfico de distribuição etária de membros
   */
  static async getAgeDistributionChart(
    schema: string,
    churchId: number
  ) {
    const prismaWithSchema = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ args, query }) {
            const [, result] = await prisma.$transaction([
              prisma.$executeRawUnsafe(`SET search_path TO "${schema}"`),
              query(args),
            ]);
            return result;
          },
        },
      },
    });

    const data = await prismaWithSchema.$queryRaw<any[]>`
      SELECT 
        CASE 
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, data_nascimento)) < 18 THEN '0-17'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, data_nascimento)) BETWEEN 18 AND 25 THEN '18-25'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, data_nascimento)) BETWEEN 26 AND 35 THEN '26-35'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, data_nascimento)) BETWEEN 36 AND 50 THEN '36-50'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, data_nascimento)) BETWEEN 51 AND 65 THEN '51-65'
          ELSE '65+'
        END as faixa_etaria,
        COUNT(*)::INT as quantidade
      FROM members
      WHERE church_id = ${churchId}
        AND data_nascimento IS NOT NULL
        AND status = 'active'
      GROUP BY faixa_etaria
      ORDER BY faixa_etaria
    `;

    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

    return {
      labels: data.map(d => d.faixa_etaria + ' anos'),
      datasets: [
        {
          data: data.map(d => d.quantidade),
          backgroundColor: colors,
          borderColor: '#FFFFFF',
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Dados para gráfico de comunicações por canal
   */
  static async getCommunicationChannelsChart(
    schema: string,
    churchId: number,
    months: number = 3
  ) {
    const prismaWithSchema = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ args, query }) {
            const [, result] = await prisma.$transaction([
              prisma.$executeRawUnsafe(`SET search_path TO "${schema}"`),
              query(args),
            ]);
            return result;
          },
        },
      },
    });

    const data = await prismaWithSchema.$queryRaw<any[]>`
      SELECT 
        tipo as canal,
        COUNT(*)::INT as total_envios,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END)::INT as entregues,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END)::INT as falhas,
        ROUND(100.0 * SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) / COUNT(*), 1) as taxa_sucesso
      FROM communications
      WHERE church_id = ${churchId}
        AND enviado_em >= NOW() - INTERVAL '${months} months'
      GROUP BY tipo
      ORDER BY total_envios DESC
    `;

    return {
      labels: data.map(d => d.canal.toUpperCase()),
      datasets: [
        {
          label: 'Total Envios',
          data: data.map(d => d.total_envios),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        },
        {
          label: 'Entregues',
          data: data.map(d => d.entregues),
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2
        },
        {
          label: 'Falhas',
          data: data.map(d => d.falhas),
          backgroundColor: 'rgba(239, 68, 68, 0.5)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 2
        }
      ]
    };
  }
}
