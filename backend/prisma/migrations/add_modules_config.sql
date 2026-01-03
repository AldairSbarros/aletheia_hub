-- ================================================================
-- Migration: Adicionar configuração de módulos por igreja
-- Data: 2026-01-02
-- Descrição: Sistema de módulos multi-tenancy
-- ================================================================

-- Adicionar coluna modules_config na tabela churches
ALTER TABLE churches 
ADD COLUMN IF NOT EXISTS modules_config JSONB DEFAULT '{
  "barnabe": false,
  "g12": false,
  "m12": false
}'::jsonb;

-- Comentário explicativo
COMMENT ON COLUMN churches.modules_config IS 'Configuração de módulos ativos para esta igreja (multi-tenancy)';

-- Índice para performance em queries JSON
CREATE INDEX IF NOT EXISTS idx_churches_modules_config 
ON churches USING GIN (modules_config);

-- ================================================================
-- Exemplos de uso:
-- ================================================================

-- Igreja com módulo Barnabé ativo:
-- UPDATE churches SET modules_config = '{"barnabe": true, "g12": false, "m12": false}' WHERE id = 'xxx';

-- Igreja com G12 ativo:
-- UPDATE churches SET modules_config = '{"barnabe": false, "g12": true, "m12": false}' WHERE id = 'yyy';

-- Igreja com múltiplos módulos:
-- UPDATE churches SET modules_config = '{"barnabe": true, "g12": true, "m12": false}' WHERE id = 'zzz';

-- Query para verificar igrejas com módulo específico:
-- SELECT * FROM churches WHERE modules_config->>'barnabe' = 'true';
