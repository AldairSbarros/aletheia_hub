-- Tabela de mapeamento para sincronização entre Aletheia e Hub
-- Armazena IDs de ambos sistemas para evitar duplicatas e manter relação

CREATE TABLE IF NOT EXISTS integrations_mapping (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL, -- 'member', 'cell', 'sermon', 'study', etc.
  hub_id UUID NOT NULL,
  aletheia_id UUID NOT NULL,
  synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB,
  
  -- Garantir unicidade
  UNIQUE(church_id, entity_type, hub_id),
  UNIQUE(church_id, entity_type, aletheia_id)
);

-- Índices para performance
CREATE INDEX idx_integrations_mapping_church ON integrations_mapping(church_id);
CREATE INDEX idx_integrations_mapping_entity ON integrations_mapping(entity_type);
CREATE INDEX idx_integrations_mapping_hub_id ON integrations_mapping(hub_id);
CREATE INDEX idx_integrations_mapping_aletheia_id ON integrations_mapping(aletheia_id);

-- Comentários
COMMENT ON TABLE integrations_mapping IS 'Mapeia IDs entre sistemas Aletheia e Hub para sincronização';
COMMENT ON COLUMN integrations_mapping.entity_type IS 'Tipo da entidade: member, cell, sermon, study, offering, etc.';
COMMENT ON COLUMN integrations_mapping.hub_id IS 'ID da entidade no sistema Hub';
COMMENT ON COLUMN integrations_mapping.aletheia_id IS 'ID da entidade no sistema Aletheia';
COMMENT ON COLUMN integrations_mapping.metadata IS 'Dados adicionais de sincronização (JSON)';

-- RLS Policy para integrations_mapping
ALTER TABLE integrations_mapping ENABLE ROW LEVEL SECURITY;

-- DevUsers podem ver tudo
CREATE POLICY "DevUsers manage all integrations_mapping"
ON integrations_mapping
FOR ALL
TO authenticated
USING (is_dev_user());

-- Usuários veem apenas da própria igreja
CREATE POLICY "Users see own church integrations_mapping"
ON integrations_mapping
FOR SELECT
TO authenticated
USING (church_id = get_user_church_id());

-- Admins podem gerenciar integrações
CREATE POLICY "Admins manage integrations_mapping"
ON integrations_mapping
FOR ALL
TO authenticated
USING (
  church_id = get_user_church_id() 
  AND has_profile('ADMIN')
);
