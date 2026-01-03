/**
 * 📊 ROTAS DE LIMITES E QUOTAS
 * 
 * Endpoints para verificar status de limites do plano
 */

import { Router, Request, Response } from 'express';
import { getLimitStatus, getUpgradeSuggestions } from '../services/limitNotifications';

const router = Router();

interface AuthRequest extends Request {
  user?: {
    id: string;
    church_id?: string;
    plan?: string;
  };
}

/**
 * GET /api/hub/limits
 * Retorna status dos limites da igreja
 */
router.get('/limits', async (req: AuthRequest, res: Response) => {
  try {
    const churchId = req.user?.church_id || req.query.church_id as string;
    const plan = req.user?.plan || req.query.plan as string || 'free';

    if (!churchId) {
      return res.status(400).json({
        error: 'church_id é obrigatório'
      });
    }

    const status = await getLimitStatus(churchId, plan);

    res.json(status);
  } catch (error) {
    console.error('Erro ao buscar status de limites:', error);
    res.status(500).json({
      error: 'Erro ao buscar status de limites'
    });
  }
});

/**
 * GET /api/hub/limits/suggestions
 * Retorna sugestões de upgrade
 */
router.get('/limits/suggestions', async (req: AuthRequest, res: Response) => {
  try {
    const plan = req.user?.plan || req.query.plan as string || 'free';
    const limitType = req.query.type as 'members' | 'cells' | 'churches' || 'members';

    const suggestions = getUpgradeSuggestions(plan, limitType);

    res.json({
      current_plan: plan,
      limit_type: limitType,
      suggestions,
      upgrade_url: '/pricing'
    });
  } catch (error) {
    console.error('Erro ao buscar sugestões:', error);
    res.status(500).json({
      error: 'Erro ao buscar sugestões'
    });
  }
});

export default router;
