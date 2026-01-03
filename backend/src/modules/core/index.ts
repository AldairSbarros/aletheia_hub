/**
 * 🌍 MÓDULO CORE (Universal)
 * 
 * Funcionalidades básicas que toda igreja precisa
 * 
 * Funcionalidades:
 * - Gestão de Membros e Usuários
 * - Gestão de Igrejas e Congregações
 * - Sistema Financeiro (Ofertas, Despesas, Receitas)
 * - Eventos e Sermões
 * - Ministérios e Pastores
 * - Visitantes e Notificações
 * - Permissões e Logs
 * - Dashboard
 * 
 * Ativação: Sempre ativo
 */

import { Application } from 'express';
import churchRoutes from '../../routes/church.routes';
import congregacaoRoutes from '../../routes/congregacao.routes';
import memberRoutes from '../../routes/member.routes';
import usuarioRoutes from '../../routes/usuario.routes';
import pastorRoutes from '../../routes/pastor.routes';
import offeringRoutes from '../../routes/offering.routes';
import despesaRoutes from '../../routes/despesa.routes';
import receitaRoutes from '../../routes/receita.routes';
import investimentosRoutes from '../../routes/investimentos.routes';
import financeiroRoutes from '../../routes/financeiro.routes';
import dashboardRoutes from '../../routes/dashboard.routes';
import ministerioLocalRoutes from '../../routes/ministerioLocal.routes';
import enderecoMembroRoutes from '../../routes/enderecoMembro.routes';
import permissaoRoutes from '../../routes/permissao.routes';
import usuarioPermissaoRoutes from '../../routes/usuarioPermissao.routes';
import notificacaoRoutes from '../../routes/notificacao.routes';
import arquivoRoutes from '../../routes/arquivo.routes';
import logRoutes from '../../routes/log.routes';
import faturaRoutes from '../../routes/fatura.routes';
import sermaoRoutes from '../../routes/sermao.routes';
import liveRoutes from '../../routes/live.routes';

export const MODULE_NAME = 'core';
export const MODULE_DESCRIPTION = 'Gestão Universal de Igreja';
export const MODULE_VERSION = '1.0.0';

/**
 * Registra todas as rotas do módulo Core (sempre ativo)
 */
export function registerCore(app: Application): void {
  console.log('🌍 Carregando Módulo Core...');

  // Rotas principais de entidades
  app.use('/api/igrejas', churchRoutes);
  app.use('/api/congregacoes', congregacaoRoutes);
  app.use('/api/membros', memberRoutes);
  app.use('/api/usuarios', usuarioRoutes);
  app.use('/api/pastores', pastorRoutes);

  // Rotas de ministérios
  app.use('/api/ministerios-locais', ministerioLocalRoutes);

  // Rotas financeiras
  app.use('/api/offerings', offeringRoutes);
  app.use('/api/despesas', despesaRoutes);
  app.use('/api/receitas', receitaRoutes);
  app.use('/api/investimentos', investimentosRoutes);
  app.use('/api/financeiro', financeiroRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // Rotas de eventos e conteúdo
  app.use('/api/sermoes', sermaoRoutes);
  app.use('/api/lives', liveRoutes);
  app.use('/api/arquivos', arquivoRoutes);

  // Rotas de gestão
  app.use('/api/enderecos-membro', enderecoMembroRoutes);
  app.use('/api/permissoes', permissaoRoutes);
  app.use('/api/usuarios-permissoes', usuarioPermissaoRoutes);
  app.use('/api/notificacoes', notificacaoRoutes);
  app.use('/api/logs', logRoutes);
  app.use('/api/faturas', faturaRoutes);

  console.log('✅ Módulo Core carregado com sucesso');
}

/**
 * Retorna capacidades do módulo Core
 */
export function getCapabilities() {
  return {
    name: MODULE_NAME,
    description: MODULE_DESCRIPTION,
    version: MODULE_VERSION,
    features: [
      'member_management',
      'user_management',
      'church_management',
      'congregation_management',
      'financial_management',
      'offerings',
      'expenses',
      'revenues',
      'investments',
      'ministries',
      'events',
      'sermons',
      'live_streams',
      'file_management',
      'notifications',
      'permissions',
      'audit_logs',
      'dashboard'
    ]
  };
}
