import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ReportExportService } from '../services/report-export.service';
import { ChartDataService } from '../services/chart-data.service';

const prisma = new PrismaClient();

/**
 * Obter estatísticas do dashboard
 */
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    const churchId = req.headers['church-id'] as string;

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

    const stats = await prismaWithSchema.$queryRaw<any[]>`
      SELECT * FROM get_dashboard_stats(${churchId}::UUID)
    `;

    res.json(stats[0]);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar estatísticas do dashboard' });
  }
};

/**
 * Obter dados para gráficos do dashboard
 */
export const getChartData = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    const churchId = parseInt(req.headers['church-id'] as string);
    const { chartType, months, tipo } = req.query;

    let chartData;

    switch (chartType) {
      case 'members-growth':
        chartData = await ChartDataService.getMembersGrowthChart(
          schema,
          churchId,
          parseInt(months as string) || 12
        );
        break;

      case 'financial':
        chartData = await ChartDataService.getFinancialChart(
          schema,
          churchId,
          parseInt(months as string) || 12
        );
        break;

      case 'financial-categories':
        chartData = await ChartDataService.getFinancialCategoriesChart(
          schema,
          churchId,
          tipo as 'entrada' | 'saida'
        );
        break;

      case 'events-attendance':
        chartData = await ChartDataService.getEventsAttendanceChart(
          schema,
          churchId,
          parseInt(months as string) || 6
        );
        break;

      case 'sermons-performance':
        chartData = await ChartDataService.getSermonsPerformanceChart(
          schema,
          churchId,
          parseInt(req.query.limit as string) || 10
        );
        break;

      case 'age-distribution':
        chartData = await ChartDataService.getAgeDistributionChart(schema, churchId);
        break;

      case 'communication-channels':
        chartData = await ChartDataService.getCommunicationChannelsChart(
          schema,
          churchId,
          parseInt(months as string) || 3
        );
        break;

      default:
        return res.status(400).json({ error: 'Tipo de gráfico inválido' });
    }

    res.json(chartData);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao gerar dados do gráfico' });
  }
};

/**
 * Executar relatório personalizado
 */
export const executeReport = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    const churchId = parseInt(req.headers['church-id'] as string);
    const { templateId, parametros } = req.body;

    // Buscar template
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

    // Executar relatório e registrar execução
    const startTime = Date.now();
    
    // TODO: Implementar lógica de execução baseada no template
    const resultado = {
      data: [],
      count: 0
    };

    const executionTime = Date.now() - startTime;

    res.json({
      success: true,
      executionTime,
      rowCount: resultado.count,
      data: resultado.data
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao executar relatório' });
  }
};

/**
 * Exportar relatório
 */
export const exportReport = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    const churchId = req.headers['church-id'] as string;
    const { executionId, formato } = req.body;

    // TODO: Buscar dados da execução
    const data = []; // Dados do relatório
    const columns = []; // Colunas do relatório
    const title = 'Relatório'; // Título

    let exportResult;

    switch (formato) {
      case 'pdf':
        exportResult = await ReportExportService.exportToPDF(
          data,
          columns,
          title,
          churchId
        );
        break;

      case 'excel':
        exportResult = await ReportExportService.exportToExcel(
          data,
          columns,
          title,
          churchId
        );
        break;

      case 'csv':
        const csvContent = ReportExportService.exportToCSV(data, columns);
        return res
          .header('Content-Type', 'text/csv')
          .header('Content-Disposition', 'attachment; filename=report.csv')
          .send(csvContent);

      default:
        return res.status(400).json({ error: 'Formato de export inválido' });
    }

    res.json({
      success: true,
      url: exportResult.url,
      filename: exportResult.filename,
      size: exportResult.size
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao exportar relatório' });
  }
};

/**
 * Listar templates de relatório
 */
export const listTemplates = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    const churchId = parseInt(req.headers['church-id'] as string);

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

    const templates = await prismaWithSchema.$queryRaw<any[]>`
      SELECT id, nome, descricao, tipo, categoria, ativo, publico
      FROM report_templates
      WHERE church_id = ${churchId}::UUID AND ativo = TRUE
      ORDER BY tipo, nome
    `;

    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar templates' });
  }
};

/**
 * Relatório de membros detalhado
 */
export const reportMembersDetailed = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    const churchId = req.headers['church-id'] as string;
    const { status, dataInicio, dataFim } = req.query;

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

    const members = await prismaWithSchema.$queryRaw<any[]>`
      SELECT * FROM report_members_detailed(
        ${churchId}::UUID,
        ${status || null}::VARCHAR,
        ${dataInicio || null}::DATE,
        ${dataFim || null}::DATE
      )
    `;

    res.json({
      total: members.length,
      data: members
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao gerar relatório de membros' });
  }
};
