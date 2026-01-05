/**
 * Sermon Search Service
 * Busca avançada de sermões com filtros, full-text search e categorização
 */

import { getPrisma } from '../utils/prismaDynamic';
import { Prisma } from '@prisma/client';

interface SearchFilters {
  query?: string;
  categoriaId?: number;
  pregador?: string;
  tags?: string[];
  dataInicio?: Date;
  dataFim?: Date;
  publicoOnly?: boolean;
  geradoPorIa?: boolean;
}

interface SearchOptions {
  limit?: number;
  offset?: number;
  orderBy?: 'relevancia' | 'data' | 'visualizacoes' | 'titulo';
  orderDirection?: 'asc' | 'desc';
}

interface SearchResult {
  sermoes: any[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

export class SermonSearchService {
  
  /**
   * Busca avançada de sermões
   */
  static async searchSermons(
    schema: string,
    churchId: number,
    filters: SearchFilters,
    options: SearchOptions = {}
  ): Promise<SearchResult> {
    const prisma = getPrisma(schema);
    
    const {
      limit = 20,
      offset = 0,
      orderBy = 'data',
      orderDirection = 'desc'
    } = options;
    
    // Construir filtros WHERE
    const where: Prisma.SermaoWhereInput = {
      igrejaId: churchId,
    };
    
    // Filtro de visibilidade pública
    if (filters.publicoOnly) {
      where.publico = true;
    }
    
    // Filtro de categoria
    if (filters.categoriaId) {
      where.categoriaId = filters.categoriaId;
    }
    
    // Filtro de pregador
    if (filters.pregador) {
      where.pregador = {
        contains: filters.pregador,
        mode: 'insensitive'
      };
    }
    
    // Filtro de geração por IA
    if (typeof filters.geradoPorIa === 'boolean') {
      where.geradoPorIa = filters.geradoPorIa;
    }
    
    // Filtro de data
    if (filters.dataInicio || filters.dataFim) {
      where.dataPregacao = {};
      if (filters.dataInicio) {
        where.dataPregacao.gte = filters.dataInicio;
      }
      if (filters.dataFim) {
        where.dataPregacao.lte = filters.dataFim;
      }
    }
    
    // Filtro de tags (usando JSONB)
    if (filters.tags && filters.tags.length > 0) {
      // Para Prisma, precisamos usar query raw para jsonb
      // Por enquanto, vamos deixar como filtro manual pós-query
    }
    
    // Busca full-text (se query fornecida)
    if (filters.query) {
      where.OR = [
        { titulo: { contains: filters.query, mode: 'insensitive' } },
        { tema: { contains: filters.query, mode: 'insensitive' } },
        { conteudo: { contains: filters.query, mode: 'insensitive' } },
        { textoBase: { contains: filters.query, mode: 'insensitive' } },
        { pregador: { contains: filters.query, mode: 'insensitive' } },
        { transcript: { contains: filters.query, mode: 'insensitive' } }
      ];
    }
    
    // Ordenação
    const orderByClause: any = {};
    switch (orderBy) {
      case 'data':
        orderByClause.dataPregacao = orderDirection;
        break;
      case 'visualizacoes':
        orderByClause.visualizacoes = orderDirection;
        break;
      case 'titulo':
        orderByClause.titulo = orderDirection;
        break;
      default:
        orderByClause.criadoEm = 'desc';
    }
    
    try {
      // Executar busca
      const [sermoes, total] = await Promise.all([
        prisma.sermao.findMany({
          where,
          orderBy: orderByClause,
          skip: offset,
          take: limit,
          select: {
            id: true,
            titulo: true,
            pregador: true,
            tema: true,
            textoBase: true,
            conteudo: true,
            audioUrl: true,
            videoUrl: true,
            documentUrl: true,
            dataPregacao: true,
            duracao_minutos: true,
            visualizacoes: true,
            downloads: true,
            publico: true,
            slug: true,
            tags: true,
            categoriaId: true,
            geradoPorIa: true,
            criadoEm: true,
            atualizadoEm: true
          }
        }),
        prisma.sermao.count({ where })
      ]);
      
      // Filtro manual de tags (se necessário)
      let filteredSermoes = sermoes;
      if (filters.tags && filters.tags.length > 0) {
        filteredSermoes = sermoes.filter(s => {
          const sermonTags = (s.tags as any) || [];
          return filters.tags!.some(tag => sermonTags.includes(tag));
        });
      }
      
      const page = Math.floor(offset / limit) + 1;
      const totalPages = Math.ceil(total / limit);
      
      return {
        sermoes: filteredSermoes,
        total,
        page,
        totalPages,
        hasMore: offset + limit < total
      };
      
    } catch (error) {
      console.error('Erro na busca de sermões:', error);
      throw error;
    }
  }
  
  /**
   * Busca por slug (para URL pública)
   */
  static async findBySlug(schema: string, slug: string): Promise<any | null> {
    const prisma = getPrisma(schema);
    
    try {
      const sermao = await prisma.sermao.findUnique({
        where: { slug },
        include: {
          // Incluir relacionamentos se existirem
        }
      });
      
      return sermao;
    } catch (error) {
      console.error('Erro ao buscar sermão por slug:', error);
      return null;
    }
  }
  
  /**
   * Buscar sermões relacionados (por tema ou categoria)
   */
  static async findRelated(
    schema: string,
    sermonId: number,
    limit: number = 5
  ): Promise<any[]> {
    const prisma = getPrisma(schema);
    
    try {
      // Buscar sermão original
      const original = await prisma.sermao.findUnique({
        where: { id: sermonId }
      });
      
      if (!original) return [];
      
      // Buscar sermões relacionados
      const related = await prisma.sermao.findMany({
        where: {
          id: { not: sermonId },
          igrejaId: original.igrejaId,
          publico: true,
          OR: [
            { categoriaId: original.categoriaId },
            { tema: { contains: original.tema || '', mode: 'insensitive' } },
            { pregador: original.pregador }
          ]
        },
        orderBy: { visualizacoes: 'desc' },
        take: limit,
        select: {
          id: true,
          titulo: true,
          pregador: true,
          tema: true,
          dataPregacao: true,
          visualizacoes: true,
          audioUrl: true,
          slug: true
        }
      });
      
      return related;
    } catch (error) {
      console.error('Erro ao buscar sermões relacionados:', error);
      return [];
    }
  }
  
  /**
   * Sermões mais populares
   */
  static async getMostPopular(
    schema: string,
    churchId: number,
    limit: number = 10
  ): Promise<any[]> {
    const prisma = getPrisma(schema);
    
    try {
      const popular = await prisma.sermao.findMany({
        where: {
          igrejaId: churchId,
          publico: true
        },
        orderBy: [
          { visualizacoes: 'desc' },
          { downloads: 'desc' }
        ],
        take: limit,
        select: {
          id: true,
          titulo: true,
          pregador: true,
          tema: true,
          dataPregacao: true,
          visualizacoes: true,
          downloads: true,
          audioUrl: true,
          slug: true
        }
      });
      
      return popular;
    } catch (error) {
      console.error('Erro ao buscar sermões populares:', error);
      return [];
    }
  }
  
  /**
   * Sermões recentes
   */
  static async getRecent(
    schema: string,
    churchId: number,
    limit: number = 10
  ): Promise<any[]> {
    const prisma = getPrisma(schema);
    
    try {
      const recent = await prisma.sermao.findMany({
        where: {
          igrejaId: churchId,
          publico: true
        },
        orderBy: { dataPregacao: 'desc' },
        take: limit,
        select: {
          id: true,
          titulo: true,
          pregador: true,
          tema: true,
          dataPregacao: true,
          visualizacoes: true,
          audioUrl: true,
          slug: true
        }
      });
      
      return recent;
    } catch (error) {
      console.error('Erro ao buscar sermões recentes:', error);
      return [];
    }
  }
  
  /**
   * Buscar por pregador
   */
  static async findByPregador(
    schema: string,
    churchId: number,
    pregador: string,
    limit: number = 20
  ): Promise<any[]> {
    const prisma = getPrisma(schema);
    
    try {
      const sermoes = await prisma.sermao.findMany({
        where: {
          igrejaId: churchId,
          pregador: {
            contains: pregador,
            mode: 'insensitive'
          }
        },
        orderBy: { dataPregacao: 'desc' },
        take: limit,
        select: {
          id: true,
          titulo: true,
          pregador: true,
          tema: true,
          textoBase: true,
          dataPregacao: true,
          duracao_minutos: true,
          visualizacoes: true,
          audioUrl: true,
          slug: true
        }
      });
      
      return sermoes;
    } catch (error) {
      console.error('Erro ao buscar sermões por pregador:', error);
      return [];
    }
  }
  
  /**
   * Buscar por categoria
   */
  static async findByCategoria(
    schema: string,
    churchId: number,
    categoriaId: number,
    limit: number = 20
  ): Promise<any[]> {
    const prisma = getPrisma(schema);
    
    try {
      const sermoes = await prisma.sermao.findMany({
        where: {
          igrejaId: churchId,
          categoriaId
        },
        orderBy: { dataPregacao: 'desc' },
        take: limit,
        select: {
          id: true,
          titulo: true,
          pregador: true,
          tema: true,
          dataPregacao: true,
          visualizacoes: true,
          audioUrl: true,
          slug: true
        }
      });
      
      return sermoes;
    } catch (error) {
      console.error('Erro ao buscar sermões por categoria:', error);
      return [];
    }
  }
  
  /**
   * Obter estatísticas de busca
   */
  static async getSearchStats(schema: string, churchId: number): Promise<any> {
    const prisma = getPrisma(schema);
    
    try {
      const [
        total,
        publicos,
        comAudio,
        comVideo,
        geradosIA
      ] = await Promise.all([
        prisma.sermao.count({ where: { igrejaId: churchId } }),
        prisma.sermao.count({ where: { igrejaId: churchId, publico: true } }),
        prisma.sermao.count({ where: { igrejaId: churchId, audioUrl: { not: null } } }),
        prisma.sermao.count({ where: { igrejaId: churchId, videoUrl: { not: null } } }),
        prisma.sermao.count({ where: { igrejaId: churchId, geradoPorIa: true } })
      ]);
      
      return {
        total,
        publicos,
        privados: total - publicos,
        comAudio,
        comVideo,
        geradosIA,
        manuais: total - geradosIA
      };
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return {};
    }
  }
}
