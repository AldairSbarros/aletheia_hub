/**
 * Webhooks Controller para Hub
 * Recebe webhooks do Aletheia
 */
import { Request, Response } from 'express';

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'shared-webhook-secret';

/**
 * Recebe webhooks do Aletheia
 */
export async function receiveAletheiaWebhook(req: Request, res: Response) {
  const secret = req.headers['x-webhook-secret'];

  // Validar secret
  if (secret !== WEBHOOK_SECRET) {
    console.warn('⚠️ Webhook recebido com secret inválido');
    return res.status(403).json({ error: 'Invalid webhook secret' });
  }

  try {
    const { event, data } = req.body;

    console.log(`📩 Webhook recebido do Aletheia: ${event}`);

    // Processar eventos
    switch (event) {
      case 'quota_exceeded':
        await handleQuotaExceeded(data);
        break;
      case 'plan_upgraded':
        await handlePlanUpgraded(data);
        break;
      case 'sermon_generated':
        await handleSermonGenerated(data);
        break;
      case 'content_generated':
        await handleContentGenerated(data);
        break;
      default:
        console.warn(`⚠️ Evento desconhecido: ${event}`);
    }

    res.json({ status: 'received', event });

  } catch (error: any) {
    console.error('❌ Erro ao processar webhook:', error.message);
    res.status(500).json({ error: error.message });
  }
}

async function handleQuotaExceeded(data: any) {
  console.log(`⚠️ Usuário ${data.user_id} atingiu limite de ${data.resource}`);
  
  // TODO: Criar notificação no Hub
  // TODO: Enviar email para usuário
  // TODO: Atualizar dashboard com alerta
}

async function handlePlanUpgraded(data: any) {
  console.log(`✅ Usuário ${data.user_id} mudou de ${data.old_plan} para ${data.new_plan}`);
  
  // TODO: Atualizar informações do usuário no Hub
  // TODO: Sincronizar benefícios
  // TODO: Enviar email de confirmação
}

async function handleSermonGenerated(data: any) {
  console.log(`📖 Sermão gerado: ${data.theme} (ID: ${data.sermon_id})`);
  
  // TODO: Notificar usuário
  // TODO: Adicionar ao histórico
}

async function handleContentGenerated(data: any) {
  console.log(`📝 Conteúdo gerado: ${data.title} (Tipo: ${data.content_type})`);
  
  // TODO: Atualizar estatísticas
  // TODO: Notificar usuário
}
