/**
 * 🚦 MIDDLEWARE DE VERIFICAÇÃO DE LIMITES POR PLANO
 * 
 * Verifica se a igreja ultrapassou os limites do seu plano de assinatura
 * antes de permitir cadastros de membros, células, etc.
 */

import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// Definição de limites por plano
const PLAN_LIMITS = {
  free: {
    max_churches: 1,
    max_members: 50,
    max_cells: 5,
    financial_module: 'basic',
    cell_models: ['hub']
  },
  basico: {
    max_churches: 1,
    max_members: 50,
    max_cells: 5,
    financial_module: 'basic',
    cell_models: ['hub']
  },
  pastor: {
    max_churches: 4,
    max_members: 200,
    max_cells: 20,
    financial_module: 'full',
    cell_models: ['hub', 'barnabe']
  },
  teologo: {
    max_churches: 1,
    max_members: 1000,
    max_cells: 50,
    financial_module: 'full',
    cell_models: ['hub']
  },
  premium: {
    max_churches: 10,
    max_members: 1500,
    max_cells: 150,
    financial_module: 'enterprise',
    cell_models: ['hub', 'barnabe']
  },
  enterprise: {
    max_churches: Infinity,
    max_members: Infinity,
    max_cells: Infinity,
    financial_module: 'enterprise',
    cell_models: ['hub', 'barnabe', 'g12', 'm12']
  },
  corporate: {
    max_churches: Infinity,
    max_members: Infinity,
    max_cells: Infinity,
    financial_module: 'enterprise',
    cell_models: ['hub', 'barnabe', 'g12', 'm12']
  }
};

interface AuthRequest extends Request {
  user?: {
    id: string;
    church_id?: string;
    plan?: string;
  };
}

/**
 * Verifica se a igreja pode adicionar mais membros
 */
export async function checkMemberLimit(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const churchId = req.user?.church_id;
    const userPlan = req.user?.plan || 'free';

    if (!churchId) {
      return res.status(400).json({
        error: 'church_id não encontrado',
        message: 'Usuário não está vinculado a uma igreja'
      });
    }

    const limits = PLAN_LIMITS[userPlan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free;

    // Se plano tem limites infinitos, permite
    if (limits.max_members === Infinity) {
      return next();
    }

    // Buscar contagem atual de membros
    const { data: church } = await supabase
      .from('churches')
      .select('id')
      .eq('id', churchId)
      .single();

    if (!church) {
      return res.status(404).json({
        error: 'Igreja não encontrada'
      });
    }

    const { count: currentMembers } = await supabase
      .from('members')
      .select('id', { count: 'exact', head: true })
      .eq('church_id', churchId);

    if ((currentMembers || 0) >= limits.max_members) {
      return res.status(403).json({
        error: 'Limite de membros atingido',
        message: `Seu plano ${userPlan.toUpperCase()} permite até ${limits.max_members} membros. Você já tem ${currentMembers} membros cadastrados.`,
        current: currentMembers,
        limit: limits.max_members,
        plan: userPlan,
        upgrade_required: true,
        suggested_plans: getSuggestedPlans(userPlan, 'members')
      });
    }

    next();
  } catch (error) {
    console.error('Erro ao verificar limite de membros:', error);
    res.status(500).json({
      error: 'Erro ao verificar limites',
      message: 'Erro interno ao processar verificação'
    });
  }
}

/**
 * Verifica se a igreja pode adicionar mais células
 */
export async function checkCellLimit(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const churchId = req.user?.church_id;
    const userPlan = req.user?.plan || 'free';

    if (!churchId) {
      return res.status(400).json({
        error: 'church_id não encontrado'
      });
    }

    const limits = PLAN_LIMITS[userPlan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free;

    if (limits.max_cells === Infinity) {
      return next();
    }

    const { count: currentCells } = await supabase
      .from('cells')
      .select('id', { count: 'exact', head: true })
      .eq('church_id', churchId);

    if ((currentCells || 0) >= limits.max_cells) {
      return res.status(403).json({
        error: 'Limite de células atingido',
        message: `Seu plano ${userPlan.toUpperCase()} permite até ${limits.max_cells} células. Você já tem ${currentCells} células cadastradas.`,
        current: currentCells,
        limit: limits.max_cells,
        plan: userPlan,
        upgrade_required: true,
        suggested_plans: getSuggestedPlans(userPlan, 'cells')
      });
    }

    next();
  } catch (error) {
    console.error('Erro ao verificar limite de células:', error);
    res.status(500).json({
      error: 'Erro ao verificar limites'
    });
  }
}

/**
 * Verifica se o usuário pode criar mais igrejas
 */
export async function checkChurchLimit(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?.id;
    const userPlan = req.user?.plan || 'free';

    if (!userId) {
      return res.status(400).json({
        error: 'Usuário não autenticado'
      });
    }

    const limits = PLAN_LIMITS[userPlan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free;

    if (limits.max_churches === Infinity) {
      return next();
    }

    // Contar igrejas do usuário
    const { count: currentChurches } = await supabase
      .from('churches')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', userId);

    if ((currentChurches || 0) >= limits.max_churches) {
      return res.status(403).json({
        error: 'Limite de igrejas atingido',
        message: `Seu plano ${userPlan.toUpperCase()} permite até ${limits.max_churches} ${limits.max_churches === 1 ? 'igreja' : 'igrejas'}. Você já tem ${currentChurches} igreja(s) cadastrada(s).`,
        current: currentChurches,
        limit: limits.max_churches,
        plan: userPlan,
        upgrade_required: true,
        suggested_plans: getSuggestedPlans(userPlan, 'churches')
      });
    }

    next();
  } catch (error) {
    console.error('Erro ao verificar limite de igrejas:', error);
    res.status(500).json({
      error: 'Erro ao verificar limites'
    });
  }
}

/**
 * Sugere planos para upgrade baseado no que o usuário precisa
 */
function getSuggestedPlans(currentPlan: string, limitType: 'members' | 'cells' | 'churches'): string[] {
  const planHierarchy = ['free', 'basico', 'pastor', 'teologo', 'premium', 'enterprise', 'corporate'];
  const currentIndex = planHierarchy.indexOf(currentPlan);

  if (limitType === 'members') {
    if (currentPlan === 'free' || currentPlan === 'basico') {
      return ['pastor', 'teologo'];
    }
    if (currentPlan === 'pastor') {
      return ['teologo', 'premium'];
    }
    if (currentPlan === 'teologo') {
      return ['premium', 'enterprise'];
    }
    return ['enterprise', 'corporate'];
  }

  if (limitType === 'churches') {
    if (currentPlan === 'free' || currentPlan === 'basico' || currentPlan === 'teologo') {
      return ['pastor', 'premium'];
    }
    return ['enterprise', 'corporate'];
  }

  // Para células
  if (currentPlan === 'free' || currentPlan === 'basico') {
    return ['pastor', 'teologo'];
  }
  if (currentPlan === 'pastor') {
    return ['teologo', 'premium'];
  }
  return ['enterprise', 'corporate'];
}

/**
 * Verifica status da igreja (ativa/inativa)
 */
export async function checkChurchStatus(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const churchId = req.user?.church_id;

    if (!churchId) {
      return res.status(400).json({
        error: 'church_id não encontrado'
      });
    }

    const { data: church } = await supabase
      .from('churches')
      .select('active')
      .eq('id', churchId)
      .single();

    if (!church || !church.active) {
      return res.status(403).json({
        error: 'Igreja inativa',
        message: 'Esta igreja está temporariamente inativa. Entre em contato com o suporte.',
        contact: 'suporte@aletheia.app.br'
      });
    }

    next();
  } catch (error) {
    console.error('Erro ao verificar status da igreja:', error);
    res.status(500).json({
      error: 'Erro ao verificar status'
    });
  }
}

/**
 * Middleware combinado que verifica todos os limites
 */
export function checkAllLimits(limitType: 'members' | 'cells' | 'churches') {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    // Sempre verifica status primeiro
    await checkChurchStatus(req, res, async () => {
      // Depois verifica o limite específico
      if (limitType === 'members') {
        await checkMemberLimit(req, res, next);
      } else if (limitType === 'cells') {
        await checkCellLimit(req, res, next);
      } else if (limitType === 'churches') {
        await checkChurchLimit(req, res, next);
      }
    });
  };
}

export { PLAN_LIMITS };
