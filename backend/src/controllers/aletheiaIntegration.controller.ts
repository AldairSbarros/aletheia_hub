/**
 * Aletheia Integration Controller
 * Endpoints do Hub para integração com Aletheia (IA Teológica)
 */
import axios from 'axios';
import { Request, Response } from 'express';
import supabaseAdmin from '../config/supabase';

const ALETHEIA_API_URL = process.env.ALETHEIA_API_URL || 'http://localhost:8000';

interface GenerateContentRequest {
  formato: string;
  tema?: string;
  texto_biblico?: string;
  personalidade?: string;
  publico?: string;
  contexto?: string;
}

/**
 * Busca quotas do usuário no Aletheia
 */
export async function getUserQuotas(req: Request, res: Response) {
  const token = req.headers.authorization;

  try {
    const response = await axios.get(
      `${ALETHEIA_API_URL}/api/user/quotas`,
      { headers: { Authorization: token } }
    );

    res.json(response.data);
  } catch (error: any) {
    console.error('Erro ao buscar quotas no Aletheia:', error.message);
    res.status(500).json({
      error: 'Erro ao buscar quotas',
      message: error.response?.data?.detail || error.message
    });
  }
}

/**
 * Gera sermão usando IA do Aletheia
 */
export async function generateSermon(req: Request, res: Response) {
  const token = req.headers.authorization;
  const { tema, texto_biblico, personalidade, publico, data_culto } = req.body;

  if (!tema || !texto_biblico) {
    return res.status(400).json({
      error: 'Campos obrigatórios: tema, texto_biblico'
    });
  }

  try {
    // 1. Gerar sermão no Aletheia
    const aletheiaResponse = await axios.post(
      `${ALETHEIA_API_URL}/api/content/generate`,
      {
        formato: 'sermao_expositivo',
        tema,
        texto_biblico,
        personalidade: personalidade || 'pentecostal',
        publico: publico || 'adulto'
      },
      { headers: { Authorization: token } }
    );

    const sermon = aletheiaResponse.data;

    // 2. Salvar no banco Supabase (Hub)
    const churchId = (req.user as any)?.church_id;
    const usuarioId = (req.user as any)?.id;

    const { data: savedSermon, error } = await supabaseAdmin
      .from('sermoes')
      .insert({
        church_id: churchId,
        usuario_id: usuarioId,
        titulo: sermon.titulo || tema,
        conteudo: sermon.conteudo,
        texto_biblico,
        data_culto: data_culto || null,
        gerado_por_ia: true,
        metadata: {
          personalidade,
          publico,
          aletheia_response: sermon
        }
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao salvar sermão no banco:', error);
      throw error;
    }

    res.json({
      message: 'Sermão gerado e salvo com sucesso',
      sermon: savedSermon,
      aletheia_data: sermon
    });

  } catch (error: any) {
    console.error('Erro ao gerar sermão:', error.message);
    res.status(500).json({
      error: 'Erro ao gerar sermão',
      message: error.response?.data?.detail || error.message
    });
  }
}

/**
 * Gera estudo de célula personalizado usando IA do Aletheia
 */
export async function generateCellStudy(req: Request, res: Response) {
  const token = req.headers.authorization;
  const { celula_id, tema, enviar_whatsapp } = req.body;

  if (!celula_id || !tema) {
    return res.status(400).json({
      error: 'Campos obrigatórios: celula_id, tema'
    });
  }

  try {
    const churchId = (req.user as any)?.church_id;

    // 1. Buscar dados da célula
    const { data: celula, error: celulaError } = await supabaseAdmin
      .from('celulas')
      .select(`
        *,
        members:members(id, nome, idade)
      `)
      .eq('id', celula_id)
      .eq('church_id', churchId)
      .single();

    if (celulaError || !celula) {
      return res.status(404).json({ error: 'Célula não encontrada' });
    }

    // 2. Gerar estudo personalizado no Aletheia
    const aletheiaResponse = await axios.post(
      `${ALETHEIA_API_URL}/api/content/generate`,
      {
        formato: 'esboço_celula',
        tema,
        personalidade: 'visao_celular',
        publico: 'jovem_adulto',
        contexto: `Célula ${celula.nome} com ${celula.members?.length || 0} membros`
      },
      { headers: { Authorization: token } }
    );

    const study = aletheiaResponse.data;

    // 3. Salvar estudo no banco
    const { data: savedStudy, error: saveError } = await supabaseAdmin
      .from('reunioes_celula')
      .insert({
        celula_id,
        church_id: churchId,
        tema,
        esboço: study.conteudo,
        data_reuniao: new Date().toISOString(),
        gerado_por_ia: true,
        metadata: {
          aletheia_response: study
        }
      })
      .select()
      .single();

    if (saveError) {
      console.error('Erro ao salvar estudo:', saveError);
      throw saveError;
    }

    // 4. Enviar para membros via WhatsApp (se solicitado)
    if (enviar_whatsapp) {
      // TODO: Implementar envio via WhatsApp Bot
      console.log(`Enviando estudo para ${celula.members?.length} membros via WhatsApp`);
    }

    res.json({
      message: 'Estudo de célula gerado com sucesso',
      study: savedStudy,
      aletheia_data: study,
      sent_to_members: enviar_whatsapp ? celula.members?.length : 0
    });

  } catch (error: any) {
    console.error('Erro ao gerar estudo de célula:', error.message);
    res.status(500).json({
      error: 'Erro ao gerar estudo de célula',
      message: error.response?.data?.detail || error.message
    });
  }
}

/**
 * Gera análise financeira usando IA do Aletheia
 */
export async function analyzeFinances(req: Request, res: Response) {
  const token = req.headers.authorization;
  const { month, year } = req.query;

  try {
    const churchId = (req.user as any)?.church_id;

    // 1. Buscar dados financeiros
    const { data: summary, error } = await supabaseAdmin
      .rpc('get_financial_summary', {
        p_church_id: churchId,
        p_month: month as string,
        p_year: year ? parseInt(year as string) : new Date().getFullYear()
      });

    if (error) {
      throw error;
    }

    // 2. Gerar análise com IA
    const prompt = `Analise este relatório financeiro da igreja e forneça recomendações:
    
    **Receitas:**
    - Total de Ofertas: R$ ${summary.total_offerings || 0}
    - Total de Dízimos: R$ ${summary.total_tithes || 0}
    - Total de Receitas: R$ ${summary.total_revenue || 0}
    
    **Despesas:**
    - Total de Despesas: R$ ${summary.total_expenses || 0}
    - Principais Categorias: ${summary.top_expense_categories?.join(', ') || 'N/A'}
    
    **Saldo:** R$ ${summary.balance || 0}
    
    Forneça:
    1. Análise do quadro financeiro atual
    2. Pontos de atenção
    3. Recomendações práticas para melhorias
    4. Sugestões de economia (se aplicável)`;

    const aletheiaResponse = await axios.post(
      `${ALETHEIA_API_URL}/api/chat`,
      {
        message: prompt,
        context: 'analise_financeira'
      },
      { headers: { Authorization: token } }
    );

    res.json({
      financial_data: summary,
      ai_analysis: aletheiaResponse.data.response,
      recommendations: aletheiaResponse.data.recommendations || []
    });

  } catch (error: any) {
    console.error('Erro ao analisar finanças:', error.message);
    res.status(500).json({
      error: 'Erro ao analisar finanças',
      message: error.response?.data?.detail || error.message
    });
  }
}

/**
 * Gera mensagem personalizada para membro (aniversário, boas-vindas, etc.)
 */
export async function generatePersonalizedMessage(req: Request, res: Response) {
  const token = req.headers.authorization;
  const { member_id, tipo_mensagem } = req.body;

  if (!member_id || !tipo_mensagem) {
    return res.status(400).json({
      error: 'Campos obrigatórios: member_id, tipo_mensagem'
    });
  }

  try {
    const churchId = (req.user as any)?.church_id;

    // 1. Buscar dados do membro
    const { data: member, error } = await supabaseAdmin
      .from('members')
      .select('*')
      .eq('id', member_id)
      .eq('church_id', churchId)
      .single();

    if (error || !member) {
      return res.status(404).json({ error: 'Membro não encontrado' });
    }

    // 2. Gerar mensagem personalizada
    let prompt = '';
    
    switch (tipo_mensagem) {
      case 'aniversario':
        prompt = `Gere uma mensagem de aniversário cristã e calorosa para ${member.nome}, membro da igreja.`;
        break;
      case 'boas_vindas':
        prompt = `Gere uma mensagem de boas-vindas cristã para ${member.nome}, novo membro da igreja.`;
        break;
      case 'motivacional':
        prompt = `Gere uma mensagem motivacional cristã para ${member.nome}, incentivando-o na fé.`;
        break;
      default:
        return res.status(400).json({ error: 'Tipo de mensagem inválido' });
    }

    const aletheiaResponse = await axios.post(
      `${ALETHEIA_API_URL}/api/chat`,
      {
        message: prompt,
        context: 'mensagem_personalizada'
      },
      { headers: { Authorization: token } }
    );

    res.json({
      member: {
        nome: member.nome,
        email: member.email,
        telefone: member.telefone
      },
      message: aletheiaResponse.data.response,
      tipo_mensagem
    });

  } catch (error: any) {
    console.error('Erro ao gerar mensagem personalizada:', error.message);
    res.status(500).json({
      error: 'Erro ao gerar mensagem',
      message: error.response?.data?.detail || error.message
    });
  }
}

/**
 * Health check do Aletheia
 */
export async function checkAletheiaHealth(req: Request, res: Response) {
  try {
    const response = await axios.get(
      `${ALETHEIA_API_URL}/health`,
      { timeout: 5000 }
    );

    res.json({
      aletheia_status: 'online',
      aletheia_url: ALETHEIA_API_URL,
      response: response.data
    });
  } catch (error: any) {
    res.json({
      aletheia_status: 'offline',
      aletheia_url: ALETHEIA_API_URL,
      error: error.message
    });
  }
}
