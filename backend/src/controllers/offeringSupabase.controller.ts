import { Request, Response } from 'express';
import supabaseAdmin from '../config/supabase';

/**
 * Listar ofertas
 */
export async function list(req: Request, res: Response) {
  try {
    const churchId = req.user!.church_id;
    const { congregacao_id, data_inicio, data_fim, tipo } = req.query;

    let query = supabaseAdmin
      .from('offerings')
      .select(`
        *,
        members!inner(id, nome),
        congregacoes!inner(id, nome)
      `)
      .order('date', { ascending: false });

    if (churchId) {
      query = query.eq('church_id', churchId);
    }

    if (congregacao_id) {
      query = query.eq('congregacao_id', congregacao_id);
    }

    if (data_inicio) {
      query = query.gte('date', data_inicio);
    }

    if (data_fim) {
      query = query.lte('date', data_fim);
    }

    if (tipo) {
      query = query.eq('type', tipo);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao listar ofertas:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Criar oferta
 */
export async function create(req: Request, res: Response) {
  try {
    const churchId = req.user!.church_id;
    
    if (!churchId) {
      return res.status(400).json({ error: 'Church ID não encontrado' });
    }

    const offeringData = {
      ...req.body,
      church_id: churchId,
      usuario_id: req.user!.id,
    };

    const { data, error } = await supabaseAdmin
      .from('offerings')
      .insert(offeringData)
      .select(`
        *,
        members!inner(id, nome),
        congregacoes!inner(id, nome)
      `)
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error: any) {
    console.error('Erro ao criar oferta:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Atualizar oferta
 */
export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const churchId = req.user!.church_id;

    const { data, error } = await supabaseAdmin
      .from('offerings')
      .update(req.body)
      .eq('id', id)
      .eq('church_id', churchId!)
      .select(`
        *,
        members!inner(id, nome)
      `)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao atualizar oferta:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Deletar oferta
 */
export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const churchId = req.user!.church_id;

    const { error } = await supabaseAdmin
      .from('offerings')
      .delete()
      .eq('id', id)
      .eq('church_id', churchId!);

    if (error) throw error;

    res.json({ message: 'Oferta deletada com sucesso' });
  } catch (error: any) {
    console.error('Erro ao deletar oferta:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Resumo financeiro
 */
export async function summary(req: Request, res: Response) {
  try {
    const churchId = req.user!.church_id;
    const { congregacao_id, data_inicio, data_fim } = req.query;

    // Total de ofertas
    let offeringsQuery = supabaseAdmin
      .from('offerings')
      .select('value');

    if (churchId) {
      offeringsQuery = offeringsQuery.eq('church_id', churchId);
    }

    if (congregacao_id) {
      offeringsQuery = offeringsQuery.eq('congregacao_id', congregacao_id);
    }

    if (data_inicio) {
      offeringsQuery = offeringsQuery.gte('date', data_inicio);
    }

    if (data_fim) {
      offeringsQuery = offeringsQuery.lte('date', data_fim);
    }

    const { data: offerings, error: offeringsError } = await offeringsQuery;

    if (offeringsError) throw offeringsError;

    const totalOfertas = offerings.reduce((sum, o) => sum + Number(o.value), 0);

    // Total de despesas
    let despesasQuery = supabaseAdmin
      .from('despesas')
      .select('valor');

    if (churchId) {
      despesasQuery = despesasQuery.eq('church_id', churchId);
    }

    if (congregacao_id) {
      despesasQuery = despesasQuery.eq('congregacao_id', congregacao_id);
    }

    if (data_inicio) {
      despesasQuery = despesasQuery.gte('data', data_inicio);
    }

    if (data_fim) {
      despesasQuery = despesasQuery.lte('data', data_fim);
    }

    const { data: despesas, error: despesasError } = await despesasQuery;

    if (despesasError) throw despesasError;

    const totalDespesas = despesas.reduce((sum, d) => sum + Number(d.valor), 0);

    // Saldo
    const saldo = totalOfertas - totalDespesas;

    res.json({
      total_ofertas: totalOfertas.toFixed(2),
      total_despesas: totalDespesas.toFixed(2),
      saldo: saldo.toFixed(2),
      quantidade_ofertas: offerings.length,
      quantidade_despesas: despesas.length,
    });
  } catch (error: any) {
    console.error('Erro ao gerar resumo:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}
