/**
 * 📢 SERVIÇO DE NOTIFICAÇÕES DE LIMITES
 * 
 * Notifica usuários quando estão próximos de atingir os limites do plano
 * ou quando precisam fazer upgrade
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

interface LimitWarning {
  type: 'members' | 'cells' | 'churches';
  current: number;
  limit: number;
  percentage: number;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  action_required: boolean;
}

/**
 * Verifica limites e retorna avisos
 */
export async function checkLimitsForChurch(churchId: string, plan: string): Promise<LimitWarning[]> {
  const warnings: LimitWarning[] = [];

  try {
    const PLAN_LIMITS: any = {
      free: { max_members: 50, max_cells: 5, max_churches: 1 },
      basico: { max_members: 50, max_cells: 5, max_churches: 1 },
      pastor: { max_members: 200, max_cells: 20, max_churches: 4 },
      teologo: { max_members: 1000, max_cells: 50, max_churches: 1 },
      premium: { max_members: 1500, max_cells: 150, max_churches: 10 },
      enterprise: { max_members: Infinity, max_cells: Infinity, max_churches: Infinity },
      corporate: { max_members: Infinity, max_cells: Infinity, max_churches: Infinity }
    };

    const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

    // Se plano tem limites infinitos, não precisa verificar
    if (limits.max_members === Infinity) {
      return [];
    }

    // Verificar membros
    const { count: memberCount } = await supabase
      .from('members')
      .select('id', { count: 'exact', head: true })
      .eq('church_id', churchId);

    if (memberCount !== null && limits.max_members !== Infinity) {
      const percentage = (memberCount / limits.max_members) * 100;
      
      if (percentage >= 100) {
        warnings.push({
          type: 'members',
          current: memberCount,
          limit: limits.max_members,
          percentage: 100,
          severity: 'critical',
          message: `Limite de membros atingido! Você atingiu ${memberCount}/${limits.max_members} membros.`,
          action_required: true
        });
      } else if (percentage >= 90) {
        warnings.push({
          type: 'members',
          current: memberCount,
          limit: limits.max_members,
          percentage: Math.round(percentage),
          severity: 'warning',
          message: `Atenção! Você está usando ${Math.round(percentage)}% do limite de membros (${memberCount}/${limits.max_members}).`,
          action_required: false
        });
      } else if (percentage >= 80) {
        warnings.push({
          type: 'members',
          current: memberCount,
          limit: limits.max_members,
          percentage: Math.round(percentage),
          severity: 'info',
          message: `Você está usando ${Math.round(percentage)}% do limite de membros (${memberCount}/${limits.max_members}).`,
          action_required: false
        });
      }
    }

    // Verificar células
    const { count: cellCount } = await supabase
      .from('cells')
      .select('id', { count: 'exact', head: true })
      .eq('church_id', churchId);

    if (cellCount !== null && limits.max_cells !== Infinity) {
      const percentage = (cellCount / limits.max_cells) * 100;
      
      if (percentage >= 100) {
        warnings.push({
          type: 'cells',
          current: cellCount,
          limit: limits.max_cells,
          percentage: 100,
          severity: 'critical',
          message: `Limite de células atingido! Você atingiu ${cellCount}/${limits.max_cells} células.`,
          action_required: true
        });
      } else if (percentage >= 90) {
        warnings.push({
          type: 'cells',
          current: cellCount,
          limit: limits.max_cells,
          percentage: Math.round(percentage),
          severity: 'warning',
          message: `Atenção! Você está usando ${Math.round(percentage)}% do limite de células (${cellCount}/${limits.max_cells}).`,
          action_required: false
        });
      } else if (percentage >= 80) {
        warnings.push({
          type: 'cells',
          current: cellCount,
          limit: limits.max_cells,
          percentage: Math.round(percentage),
          severity: 'info',
          message: `Você está usando ${Math.round(percentage)}% do limite de células (${cellCount}/${limits.max_cells}).`,
          action_required: false
        });
      }
    }

    return warnings;
  } catch (error) {
    console.error('Erro ao verificar limites:', error);
    return [];
  }
}

/**
 * Endpoint para verificar status dos limites
 */
export async function getLimitStatus(churchId: string, plan: string) {
  const warnings = await checkLimitsForChurch(churchId, plan);

  const PLAN_LIMITS: any = {
    free: { max_members: 50, max_cells: 5 },
    basico: { max_members: 50, max_cells: 5 },
    pastor: { max_members: 200, max_cells: 20 },
    teologo: { max_members: 1000, max_cells: 50 },
    premium: { max_members: 1500, max_cells: 150 },
    enterprise: { max_members: Infinity, max_cells: Infinity },
    corporate: { max_members: Infinity, max_cells: Infinity }
  };

  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

  // Buscar contagens atuais
  const { count: memberCount } = await supabase
    .from('members')
    .select('id', { count: 'exact', head: true })
    .eq('church_id', churchId);

  const { count: cellCount } = await supabase
    .from('cells')
    .select('id', { count: 'exact', head: true })
    .eq('church_id', churchId);

  return {
    plan,
    limits: {
      members: {
        current: memberCount || 0,
        max: limits.max_members === Infinity ? 'unlimited' : limits.max_members,
        percentage: limits.max_members === Infinity ? 0 : Math.round(((memberCount || 0) / limits.max_members) * 100),
        available: limits.max_members === Infinity ? 'unlimited' : limits.max_members - (memberCount || 0)
      },
      cells: {
        current: cellCount || 0,
        max: limits.max_cells === Infinity ? 'unlimited' : limits.max_cells,
        percentage: limits.max_cells === Infinity ? 0 : Math.round(((cellCount || 0) / limits.max_cells) * 100),
        available: limits.max_cells === Infinity ? 'unlimited' : limits.max_cells - (cellCount || 0)
      }
    },
    warnings,
    has_critical_warnings: warnings.some(w => w.severity === 'critical'),
    needs_upgrade: warnings.some(w => w.action_required)
  };
}

/**
 * Gera sugestões de upgrade personalizadas
 */
export function getUpgradeSuggestions(currentPlan: string, limitType: 'members' | 'cells' | 'churches') {
  const suggestions: any = {
    free: {
      members: [
        { plan: 'pastor', reason: 'Até 200 membros e 4 igrejas' },
        { plan: 'teologo', reason: 'Até 1000 membros - NOSSO ALVO' }
      ],
      cells: [
        { plan: 'pastor', reason: 'Até 20 células com modelo Barnabé' },
        { plan: 'teologo', reason: 'Até 50 células com recursos avançados' }
      ]
    },
    basico: {
      members: [
        { plan: 'pastor', reason: 'Até 200 membros e 4 igrejas' },
        { plan: 'teologo', reason: 'Até 1000 membros - NOSSO ALVO' }
      ],
      cells: [
        { plan: 'pastor', reason: 'Até 20 células com modelo Barnabé' },
        { plan: 'teologo', reason: 'Até 50 células com recursos avançados' }
      ]
    },
    pastor: {
      members: [
        { plan: 'teologo', reason: 'Até 1000 membros em 1 igreja' },
        { plan: 'premium', reason: 'Até 1500 membros em 3 igrejas' }
      ],
      cells: [
        { plan: 'teologo', reason: 'Até 50 células' },
        { plan: 'premium', reason: 'Até 150 células' }
      ]
    },
    teologo: {
      members: [
        { plan: 'premium', reason: 'Multi-igreja com 1500 membros' },
        { plan: 'enterprise', reason: 'Membros ilimitados' }
      ],
      cells: [
        { plan: 'premium', reason: 'Até 150 células' },
        { plan: 'enterprise', reason: 'Células ilimitadas' }
      ]
    },
    premium: {
      members: [
        { plan: 'enterprise', reason: 'Membros e igrejas ilimitados' }
      ],
      cells: [
        { plan: 'enterprise', reason: 'Células ilimitadas' }
      ]
    }
  };

  return suggestions[currentPlan]?.[limitType] || [
    { plan: 'enterprise', reason: 'Recursos ilimitados' }
  ];
}
