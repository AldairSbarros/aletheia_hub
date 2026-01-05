import { Request, Response } from 'express';
import * as sermaoService from '../services/sermao.service';
import { SermonSearchService } from '../services/sermon-search.service';

// Criar sermão
export const create = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });

    const sermao = await sermaoService.createSermao(schema, req.body);
    res.status(201).json(sermao);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

// Listar sermões
export const list = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });

    const sermaos = await sermaoService.listSermaos(schema);
    res.json(sermaos);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

// Obter sermão por ID
export const get = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });

    const { id } = req.params;
    const sermao = await sermaoService.getSermao(schema, Number(id));
    if (!sermao) return res.status(404).json({ error: 'Sermão não encontrado.' });
    res.json(sermao);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

// Atualizar sermão
export const update = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });

    const { id } = req.params;
    const sermao = await sermaoService.updateSermao(schema, Number(id), req.body);
    res.json(sermao);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

// Remover sermão
export const remove = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });

    const { id } = req.params;
    await sermaoService.deleteSermao(schema, Number(id));
    res.json({ message: 'Sermão removido com sucesso.' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

// Busca avançada de sermões
export const search = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const churchId = Number(req.headers['church-id']);
    if (!churchId) return res.status(400).json({ error: 'Church ID não informado.' });
    
    const {
      query,
      categoriaId,
      pregador,
      tags,
      dataInicio,
      dataFim,
      publicoOnly,
      geradoPorIa,
      limit,
      offset,
      orderBy,
      orderDirection
    } = req.query;
    
    const filters: any = {};
    if (query) filters.query = query as string;
    if (categoriaId) filters.categoriaId = Number(categoriaId);
    if (pregador) filters.pregador = pregador as string;
    if (tags) filters.tags = (tags as string).split(',');
    if (dataInicio) filters.dataInicio = new Date(dataInicio as string);
    if (dataFim) filters.dataFim = new Date(dataFim as string);
    if (publicoOnly) filters.publicoOnly = publicoOnly === 'true';
    if (geradoPorIa !== undefined) filters.geradoPorIa = geradoPorIa === 'true';
    
    const options: any = {};
    if (limit) options.limit = Number(limit);
    if (offset) options.offset = Number(offset);
    if (orderBy) options.orderBy = orderBy as string;
    if (orderDirection) options.orderDirection = orderDirection as 'asc' | 'desc';
    
    const result = await SermonSearchService.searchSermons(
      schema,
      churchId,
      filters,
      options
    );
    
    res.json(result);
  } catch (error: any) {
    console.error('Erro na busca:', error);
    res.status(500).json({ error: error.message });
  }
};

// Buscar sermão por slug (público)
export const getBySlug = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const { slug } = req.params;
    const sermao = await SermonSearchService.findBySlug(schema, slug);
    
    if (!sermao || !sermao.publico) {
      return res.status(404).json({ error: 'Sermão não encontrado.' });
    }
    
    // Registrar visualização
    await sermaoService.incrementViews(schema, sermao.id);
    
    res.json(sermao);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Sermões relacionados
export const getRelated = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const { id } = req.params;
    const limit = Number(req.query.limit) || 5;
    
    const related = await SermonSearchService.findRelated(schema, Number(id), limit);
    res.json(related);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Sermões mais populares
export const getMostPopular = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const churchId = Number(req.headers['church-id']);
    if (!churchId) return res.status(400).json({ error: 'Church ID não informado.' });
    
    const limit = Number(req.query.limit) || 10;
    
    const popular = await SermonSearchService.getMostPopular(schema, churchId, limit);
    res.json(popular);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Estatísticas de sermões
export const getStats = async (req: Request, res: Response) => {
  try {
    const schema = req.headers['schema'] as string;
    if (!schema) return res.status(400).json({ error: 'Schema não informado no header.' });
    
    const churchId = Number(req.headers['church-id']);
    if (!churchId) return res.status(400).json({ error: 'Church ID não informado.' });
    
    const stats = await SermonSearchService.getSearchStats(schema, churchId);
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};