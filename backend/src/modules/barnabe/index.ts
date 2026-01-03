/**
 * 🧑‍🤝‍🧑 MÓDULO BARNABÉ
 * 
 * Sistema de Gestão de Células baseado no Modelo Barnabé
 * 
 * Funcionalidades:
 * - Células e Reuniões
 * - Discipulado e Encontros
 * - Escola de Líderes (5 Trilhos)
 * - Presença e Mensagens
 * - Relatórios de Células
 * - Supervisão e Multiplicação
 * 
 * Ativação: ENABLE_BARNABE=true
 */

import { Router, Application } from 'express';
import celulaRoutes from '../../routes/celula.routes';
import reuniaoCelulaRoutes from '../../routes/reuniaoCelula.routes';
import presencaCelulaRoutes from '../../routes/presencaCelula.routes';
import mensagemCelulaRoutes from '../../routes/mensagemCelula.routes';
import discipuladoRoutes from '../../routes/discipulado.routes';
import encontroRoutes from '../../routes/encontro.routes';
import escolaLideresTurmaRoutes from '../../routes/escolaLideresTurma.routes';
import escolaLideresLicaoRoutes from '../../routes/escolaLideresLicao.routes';
import escolaLideresModuloRoutes from '../../routes/escolaLideresModulo.routes';
import relatorioCelulaRoutes from '../../routes/relatorioCelula.routes';
import relatorioDiscipuladoRoutes from '../../routes/relatorioDiscipulado.routes';
import visitanteCelulaRoutes from '../../routes/visitante.routes';

export const MODULE_NAME = 'barnabe';
export const MODULE_DESCRIPTION = 'Gestão de Células - Modelo Barnabé';
export const MODULE_VERSION = '1.0.0';

/**
 * Registra todas as rotas do módulo Barnabé
 */
export function registerBarnabe(app: Application): void {
  console.log('🧑‍🤝‍🧑 Carregando Módulo Barnabé...');

  // Rotas de Células
  app.use('/api/celulas', celulaRoutes);
  app.use('/api/reunioes-celula', reuniaoCelulaRoutes);
  app.use('/api/presencas-celula', presencaCelulaRoutes);
  app.use('/api/mensagens-celula', mensagemCelulaRoutes);
  app.use('/api/visitantes-celula', visitanteCelulaRoutes);

  // Rotas de Discipulado
  app.use('/api/discipulado', discipuladoRoutes);
  app.use('/api/encontros', encontroRoutes);

  // Rotas de Escola de Líderes (5 Trilhos)
  app.use('/api/escola-lideres-turmas', escolaLideresTurmaRoutes);
  app.use('/api/escola-lideres-licoes', escolaLideresLicaoRoutes);
  app.use('/api/escola-lideres-modulos', escolaLideresModuloRoutes);

  // Rotas de Relatórios
  app.use('/api/relatorios-celula', relatorioCelulaRoutes);
  app.use('/api/relatorios-discipulado', relatorioDiscipuladoRoutes);

  console.log('✅ Módulo Barnabé carregado com sucesso');
}

/**
 * Retorna capacidades do módulo Barnabé
 */
export function getCapabilities() {
  return {
    name: MODULE_NAME,
    description: MODULE_DESCRIPTION,
    version: MODULE_VERSION,
    features: [
      'cells_management',
      'cell_meetings',
      'cell_presence',
      'cell_messages',
      'discipleship',
      'discipleship_encounters',
      'leaders_school',
      'trilhos_barnabe',
      'cell_reports',
      'supervision',
      'multiplication'
    ],
    trilhos: [
      { id: 1, name: 'Fundamentos da Fé', duration: '6-8 semanas', level: 'novo_convertido' },
      { id: 2, name: 'Vida de Discípulo', duration: '8-10 semanas', level: 'discipulo' },
      { id: 3, name: 'Formação de Líder de Célula', duration: '10-12 semanas', level: 'lider_celula' },
      { id: 4, name: 'Liderança de Geração', duration: 'contínuo', level: 'lider_geracao' },
      { id: 5, name: 'Ministério Pastoral', duration: 'contínuo', level: 'pastor' }
    ]
  };
}
