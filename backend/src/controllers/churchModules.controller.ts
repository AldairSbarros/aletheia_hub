/**
 * 🎛️ Church Modules Controller
 * 
 * Gerencia configuração de módulos por igreja
 */

import { Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

/**
 * Atualiza configuração de módulos da igreja
 */
export async function updateChurchModules(req: Request, res: Response): Promise<void> {
  try {
    const { churchId } = req.params;
    const { modules_config } = req.body;

    if (!churchId) {
      res.status(400).json({ error: 'church_id é obrigatório' });
      return;
    }

    if (!modules_config || typeof modules_config !== 'object') {
      res.status(400).json({ error: 'modules_config inválido' });
      return;
    }

    // Atualiza no Supabase
    const { data, error } = await supabase
      .from('churches')
      .update({ modules_config })
      .eq('id', churchId)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar módulos:', error);
      res.status(500).json({ error: 'Erro ao atualizar configuração' });
      return;
    }

    console.log(`✅ Módulos atualizados para igreja ${churchId}:`, modules_config);

    res.json({
      success: true,
      church_id: churchId,
      modules_config: data.modules_config,
      message: 'Configuração de módulos atualizada com sucesso'
    });
  } catch (error) {
    console.error('Erro no updateChurchModules:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

/**
 * Busca configuração de módulos da igreja
 */
export async function getChurchModules(req: Request, res: Response): Promise<void> {
  try {
    const { churchId } = req.params;

    if (!churchId) {
      res.status(400).json({ error: 'church_id é obrigatório' });
      return;
    }

    const { data, error } = await supabase
      .from('churches')
      .select('modules_config')
      .eq('id', churchId)
      .single();

    if (error) {
      console.error('Erro ao buscar módulos:', error);
      res.status(500).json({ error: 'Erro ao buscar configuração' });
      return;
    }

    res.json({
      church_id: churchId,
      modules_config: data?.modules_config || { barnabe: false, g12: false, m12: false }
    });
  } catch (error) {
    console.error('Erro no getChurchModules:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
