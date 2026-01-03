import { Request, Response } from 'express';
import supabaseAdmin from '../config/supabase';

/**
 * Listar membros
 */
export async function list(req: Request, res: Response) {
  try {
    const churchId = req.user!.church_id;
    
    // DevUser vê todos, usuários comuns veem apenas da sua igreja
    let query = supabaseAdmin
      .from('members')
      .select(`
        *,
        congregacoes!inner(id, nome),
        celulas(id, nome)
      `);

    if (churchId) {
      query = query.eq('church_id', churchId);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao listar membros:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Buscar membro por ID
 */
export async function getById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const churchId = req.user!.church_id;

    let query = supabaseAdmin
      .from('members')
      .select(`
        *,
        congregacoes!inner(id, nome),
        celulas(id, nome),
        discipulador:members!discipulador_id(id, nome)
      `)
      .eq('id', id);

    if (churchId) {
      query = query.eq('church_id', churchId);
    }

    const { data, error } = await query.single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Membro não encontrado' });
      }
      throw error;
    }

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao buscar membro:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Criar membro
 */
export async function create(req: Request, res: Response) {
  try {
    const churchId = req.user!.church_id;
    
    if (!churchId) {
      return res.status(400).json({ 
        error: 'Church ID não encontrado' 
      });
    }

    const memberData = {
      ...req.body,
      church_id: churchId
    };

    const { data, error } = await supabaseAdmin
      .from('members')
      .insert(memberData)
      .select(`
        *,
        congregacoes!inner(id, nome)
      `)
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error: any) {
    console.error('Erro ao criar membro:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Atualizar membro
 */
export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const churchId = req.user!.church_id;

    // Verificar se membro existe e pertence à igreja
    const { data: existing } = await supabaseAdmin
      .from('members')
      .select('id')
      .eq('id', id)
      .eq('church_id', churchId!)
      .single();

    if (!existing) {
      return res.status(404).json({ error: 'Membro não encontrado' });
    }

    const { data, error } = await supabaseAdmin
      .from('members')
      .update(req.body)
      .eq('id', id)
      .select(`
        *,
        congregacoes!inner(id, nome)
      `)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao atualizar membro:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Deletar membro
 */
export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const churchId = req.user!.church_id;

    const { error } = await supabaseAdmin
      .from('members')
      .delete()
      .eq('id', id)
      .eq('church_id', churchId!);

    if (error) throw error;

    res.json({ message: 'Membro deletado com sucesso' });
  } catch (error: any) {
    console.error('Erro ao deletar membro:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Listar discipulandos de um membro
 */
export async function listDiscipulandos(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const churchId = req.user!.church_id;

    const { data, error } = await supabaseAdmin
      .from('members')
      .select('id, nome, email, telefone')
      .eq('discipulador_id', id)
      .eq('church_id', churchId!);

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao listar discipulandos:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}
