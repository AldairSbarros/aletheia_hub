/**
 * 🎛️ SISTEMA DE MÓDULOS MULTI-TENANCY
 * 
 * Gerencia a ativação/desativação de módulos do Hub por igreja
 * 
 * Módulos disponíveis:
 * - core: Gestão universal (sempre ativo)
 * - barnabe: Células - Modelo Barnabé (opcional)
 * - g12: Células - Modelo G12 (futuro)
 * - m12: Células - Modelo M12 (futuro)
 * 
 * Configuração por igreja no Supabase:
 * - Campo: churches.modules_config (JSONB)
 * - Exemplo: {"barnabe": true, "g12": false, "m12": false}
 */

import { Application } from 'express';
import { createClient } from '@supabase/supabase-js';
import * as core from './core';
import * as barnabe from './barnabe';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

export interface ModuleInfo {
  name: string;
  description: string;
  version: string;
  enabled: boolean;
  features: string[];
  metadata?: any;
}

export interface ModulesConfig {
  barnabe?: boolean;
  g12?: boolean;
  m12?: boolean;
}

/**
 * Busca configuração de módulos de uma igreja no Supabase
 */
export async function getChurchModulesConfig(churchId: string): Promise<ModulesConfig> {
  try {
    const { data, error } = await supabase
      .from('churches')
      .select('modules_config')
      .eq('id', churchId)
      .single();

    if (error) {
      console.error('❌ Erro ao buscar módulos da igreja:', error);
      return { barnabe: false, g12: false, m12: false };
    }

    return data?.modules_config || { barnabe: false, g12: false, m12: false };
  } catch (err) {
    console.error('❌ Erro ao consultar Supabase:', err);
    return { barnabe: false, g12: false, m12: false };
  }
}

/**
 * Detecta módulos ativos para uma igreja específica
 */
export async function detectModules(churchId?: string): Promise<Record<string, boolean>> {
  // Se não passar churchId, usa fallback de env vars (desenvolvimento)
  if (!churchId) {
    console.log('⚠️ Modo desenvolvimento: usando variáveis de ambiente');
    return {
      core: true,
      barnabe: process.env.ENABLE_BARNABE === 'true' || process.env.CELL_MODEL === 'barnabe',
    };
  }

  // Busca configuração da igreja
  const config = await getChurchModulesConfig(churchId);
  
  return {
    core: true, // Sempre ativo
    barnabe: config.barnabe || false,
    g12: config.g12 || false,
    m12: config.m12 || false,
  };
}

/**
 * Carrega módulos ativos (usado no startup da aplicação)
 */
export function loadModules(app: Application): ModuleInfo[] {
  const loadedModules: ModuleInfo[] = [];

  console.log('🎛️ Carregando módulos no startup...');

  // Core (sempre ativo)
  core.registerCore(app);
  const capabilities = core.getCapabilities();
  loadedModules.push({
    ...capabilities,
    enabled: true
  });

  // Barnabé (registra rotas, mas ativação é por igreja)
  barnabe.registerBarnabe(app);

  console.log(`✅ ${loadedModules.length} módulo(s) registrado(s)`);
  console.log('ℹ️ Módulos adicionais são ativados por igreja via Supabase');
  return loadedModules;
}

/**
 * Retorna capacidades dos módulos ativos para uma igreja
 */
export async function getModulesCapabilities(churchId?: string): Promise<ModuleInfo[]> {
  const modules = await detectModules(churchId);
  const capabilities: ModuleInfo[] = [];

  if (modules.core) {
    capabilities.push({
      ...core.getCapabilities(),
      enabled: true
    });
  }

  if (modules.barnabe) {
    const barnabeCapabilities = barnabe.getCapabilities();
    capabilities.push({
      ...barnabeCapabilities,
      enabled: true,
      metadata: barnabeCapabilities.trilhos
    });
  }

  // Futuro: g12, m12

  return capabilities;
}
