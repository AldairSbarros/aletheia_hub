/**
 * Webhooks Service para Hub
 * Envia e recebe notificações do Aletheia
 */
import axios from 'axios';

const ALETHEIA_WEBHOOK_URL = process.env.ALETHEIA_WEBHOOK_URL || 'http://localhost:8000/webhooks/hub';
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'shared-webhook-secret';

interface WebhookPayload {
  event: string;
  data: any;
  timestamp: string;
  source: string;
}

/**
 * Envia webhook para o Aletheia
 */
export async function notifyAletheia(event: string, data: any): Promise<boolean> {
  try {
    const payload: WebhookPayload = {
      event,
      data,
      timestamp: new Date().toISOString(),
      source: 'hub'
    };

    await axios.post(ALETHEIA_WEBHOOK_URL, payload, {
      headers: {
        'X-Webhook-Secret': WEBHOOK_SECRET,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log(`✅ Webhook enviado para Aletheia: ${event}`);
    return true;

  } catch (error: any) {
    console.error(`❌ Erro ao enviar webhook ${event}:`, error.message);
    return false;
  }
}

// Funções de conveniência para eventos específicos

export async function notifyNewMember(memberData: any) {
  await notifyAletheia('new_member', {
    id: memberData.id,
    nome: memberData.nome,
    email: memberData.email,
    telefone: memberData.telefone,
    church_id: memberData.church_id
  });
}

export async function notifyNewOffering(offeringData: any) {
  await notifyAletheia('new_offering', {
    id: offeringData.id,
    valor: offeringData.valor,
    tipo: offeringData.tipo,
    church_id: offeringData.church_id,
    data: offeringData.data
  });
}

export async function notifyNewCell(cellData: any) {
  await notifyAletheia('new_cell', {
    id: cellData.id,
    nome: cellData.nome,
    church_id: cellData.church_id,
    lider_id: cellData.lider_id
  });
}

export async function notifyMemberBirthday(memberData: any) {
  await notifyAletheia('member_birthday', {
    id: memberData.id,
    nome: memberData.nome,
    telefone: memberData.telefone,
    church_id: memberData.church_id,
    data_nascimento: memberData.data_nascimento
  });
}
