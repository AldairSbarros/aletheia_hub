-- =====================================================
-- EKLESIA HUB - SCHEMA SUPABASE
-- Migração do Prisma Multi-tenancy para Supabase RLS
-- Data: 1 de janeiro de 2026
-- =====================================================

-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- TIPOS ENUMERADOS
-- =====================================================

CREATE TYPE perfil_usuario AS ENUM ('ADMIN', 'Dirigente', 'Tesoureiro', 'Secretario', 'Pastor');
CREATE TYPE status_church AS ENUM ('ativa', 'inativa', 'trial', 'suspensa');
CREATE TYPE tipo_plano AS ENUM ('mensal', 'anual', 'trial', 'vitalicio');
CREATE TYPE status_venda AS ENUM ('pago', 'pendente', 'cancelado', 'expirado');
CREATE TYPE status_fatura AS ENUM ('paga', 'pendente', 'cancelada');

-- =====================================================
-- TABELA: churches (Igrejas - Multi-tenancy)
-- =====================================================

CREATE TABLE churches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL, -- Migrar para Supabase Auth depois
  logo TEXT,
  
  -- Endereço
  endereco_rua TEXT,
  endereco_numero TEXT,
  endereco_bairro TEXT,
  endereco_cidade TEXT,
  endereco_estado TEXT,
  endereco_cep TEXT,
  endereco_latitude FLOAT,
  endereco_longitude FLOAT,
  
  -- Pastor principal
  pastor_principal_id UUID,
  
  -- Multi-tenancy
  status status_church DEFAULT 'ativa',
  
  -- Metadados
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_churches_email ON churches(email);
CREATE INDEX idx_churches_status ON churches(status);

-- =====================================================
-- TABELA: dev_users (Super Admins Globais)
-- =====================================================

CREATE TABLE dev_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  senha TEXT NOT NULL, -- Migrar para Supabase Auth
  perfil TEXT DEFAULT 'admin', -- 'admin', 'suporte'
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_dev_users_email ON dev_users(email);

-- =====================================================
-- TABELA: pastores
-- =====================================================

CREATE TABLE pastores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  email TEXT,
  telefone TEXT,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pastores_church ON pastores(church_id);
CREATE INDEX idx_pastores_email ON pastores(email);

-- Adicionar FK para pastor principal
ALTER TABLE churches 
ADD CONSTRAINT fk_churches_pastor_principal 
FOREIGN KEY (pastor_principal_id) 
REFERENCES pastores(id) ON DELETE SET NULL;

-- =====================================================
-- TABELA: congregacoes (Filiais das Igrejas)
-- =====================================================

CREATE TABLE congregacoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  
  -- Endereço
  endereco TEXT,
  telefone TEXT,
  latitude FLOAT,
  longitude FLOAT,
  
  -- Pastor dirigente
  pastor_dirigente_id UUID REFERENCES pastores(id) ON DELETE SET NULL,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_congregacoes_church ON congregacoes(church_id);
CREATE INDEX idx_congregacoes_pastor ON congregacoes(pastor_dirigente_id);

-- =====================================================
-- TABELA: usuarios (Usuários das Igrejas)
-- =====================================================

CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  email TEXT NOT NULL,
  senha TEXT NOT NULL,
  perfil perfil_usuario NOT NULL,
  
  -- Multi-tenancy
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID REFERENCES congregacoes(id) ON DELETE SET NULL,
  
  -- Configurações
  ativo BOOLEAN DEFAULT true,
  token_temporario TEXT,
  whatsapp TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(email, church_id) -- Email único por igreja
);

CREATE INDEX idx_usuarios_church ON usuarios(church_id);
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_congregacao ON usuarios(congregacao_id);

-- =====================================================
-- TABELA: members (Membros das Congregações)
-- =====================================================

CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  senha TEXT, -- Para login opcional
  
  -- Multi-tenancy
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  
  -- Endereço
  endereco_rua TEXT,
  endereco_numero TEXT,
  endereco_bairro TEXT,
  endereco_cidade TEXT,
  endereco_estado TEXT,
  endereco_cep TEXT,
  endereco_latitude FLOAT,
  endereco_longitude FLOAT,
  
  -- Dados pessoais
  data_nascimento DATE,
  whatsapp TEXT,
  
  -- Célula
  celula_id UUID,
  
  -- Discipulado (auto-relação)
  discipulador_id UUID REFERENCES members(id) ON DELETE SET NULL,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_members_church ON members(church_id);
CREATE INDEX idx_members_congregacao ON members(congregacao_id);
CREATE INDEX idx_members_celula ON members(celula_id);
CREATE INDEX idx_members_discipulador ON members(discipulador_id);
CREATE INDEX idx_members_email ON members(email);

-- =====================================================
-- TABELA: ministerios
-- =====================================================

CREATE TABLE ministerios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  lider_id UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ministerios_church ON ministerios(church_id);
CREATE INDEX idx_ministerios_congregacao ON ministerios(congregacao_id);

-- Tabela de junção: members <-> ministerios
CREATE TABLE ministerios_members (
  ministerio_id UUID NOT NULL REFERENCES ministerios(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  PRIMARY KEY (ministerio_id, member_id)
);

-- =====================================================
-- TABELA: ministerios_locais (Liderança da Congregação)
-- =====================================================

CREATE TABLE ministerios_locais (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ministerios_locais_church ON ministerios_locais(church_id);

-- Tabela de junção: members <-> ministerios_locais
CREATE TABLE ministerios_locais_members (
  ministerio_local_id UUID NOT NULL REFERENCES ministerios_locais(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  PRIMARY KEY (ministerio_local_id, member_id)
);

-- =====================================================
-- TABELA: celulas
-- =====================================================

CREATE TABLE celulas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  tipo TEXT,
  
  -- Multi-tenancy
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  
  -- Líderes
  lider_id UUID REFERENCES members(id) ON DELETE SET NULL,
  anfitriao_id UUID REFERENCES members(id) ON DELETE SET NULL,
  
  -- Localização
  local TEXT,
  dia_semana TEXT,
  horario TEXT,
  latitude FLOAT,
  longitude FLOAT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_celulas_church ON celulas(church_id);
CREATE INDEX idx_celulas_congregacao ON celulas(congregacao_id);
CREATE INDEX idx_celulas_lider ON celulas(lider_id);

-- Adicionar FK de célula em members
ALTER TABLE members 
ADD CONSTRAINT fk_members_celula 
FOREIGN KEY (celula_id) 
REFERENCES celulas(id) ON DELETE SET NULL;

-- =====================================================
-- TABELA: reunioes_celula
-- =====================================================

CREATE TABLE reunioes_celula (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  data TIMESTAMPTZ NOT NULL,
  tema TEXT,
  celula_id UUID NOT NULL REFERENCES celulas(id) ON DELETE CASCADE,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  latitude FLOAT,
  longitude FLOAT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reunioes_celula_church ON reunioes_celula(church_id);
CREATE INDEX idx_reunioes_celula_celula ON reunioes_celula(celula_id);
CREATE INDEX idx_reunioes_celula_data ON reunioes_celula(data);

-- =====================================================
-- TABELA: presencas_celula
-- =====================================================

CREATE TABLE presencas_celula (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reuniao_id UUID NOT NULL REFERENCES reunioes_celula(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  presente BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(reuniao_id, member_id)
);

CREATE INDEX idx_presencas_celula_church ON presencas_celula(church_id);
CREATE INDEX idx_presencas_celula_reuniao ON presencas_celula(reuniao_id);

-- =====================================================
-- TABELA: visitantes_celula
-- =====================================================

CREATE TABLE visitantes_celula (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  reuniao_id UUID NOT NULL REFERENCES reunioes_celula(id) ON DELETE CASCADE,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  telefone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_visitantes_celula_church ON visitantes_celula(church_id);

-- =====================================================
-- TABELA: mensagens_celula
-- =====================================================

CREATE TABLE mensagens_celula (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  titulo TEXT NOT NULL,
  conteudo TEXT NOT NULL,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  celula_id UUID REFERENCES celulas(id) ON DELETE CASCADE,
  data TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_mensagens_celula_church ON mensagens_celula(church_id);

-- =====================================================
-- TABELA: escola_lideres_turmas
-- =====================================================

CREATE TABLE escola_lideres_turmas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_escola_turmas_church ON escola_lideres_turmas(church_id);

-- Tabela de junção: turmas <-> alunos
CREATE TABLE escola_turmas_alunos (
  turma_id UUID NOT NULL REFERENCES escola_lideres_turmas(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  PRIMARY KEY (turma_id, member_id)
);

-- =====================================================
-- TABELA: escola_lideres_modulos
-- =====================================================

CREATE TABLE escola_lideres_modulos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  turma_id UUID NOT NULL REFERENCES escola_lideres_turmas(id) ON DELETE CASCADE,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  ordem INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_escola_modulos_church ON escola_lideres_modulos(church_id);

-- =====================================================
-- TABELA: escola_lideres_licoes
-- =====================================================

CREATE TABLE escola_lideres_licoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  modulo_id UUID NOT NULL REFERENCES escola_lideres_modulos(id) ON DELETE CASCADE,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  conteudo TEXT,
  ordem INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_escola_licoes_church ON escola_lideres_licoes(church_id);

-- =====================================================
-- TABELA: encontros (Encontros/Retiros)
-- =====================================================

CREATE TABLE encontros (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  data TIMESTAMPTZ NOT NULL,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_encontros_church ON encontros(church_id);

-- Tabela de junção: encontros <-> participantes
CREATE TABLE encontros_participantes (
  encontro_id UUID NOT NULL REFERENCES encontros(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  PRIMARY KEY (encontro_id, member_id)
);

-- =====================================================
-- TABELA: encontros_discipulado (Reuniões de Discipulado)
-- =====================================================

CREATE TABLE encontros_discipulado (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  discipulador_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  discipulando_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  data TIMESTAMPTZ NOT NULL,
  assunto TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_encontros_discipulado_church ON encontros_discipulado(church_id);
CREATE INDEX idx_encontros_discipulado_discipulador ON encontros_discipulado(discipulador_id);

-- =====================================================
-- TABELA: offerings (Ofertas)
-- =====================================================

CREATE TABLE offerings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL,
  value DECIMAL(10, 2) NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  service TEXT,
  receipt_photo TEXT,
  numero_recibo TEXT,
  
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_offerings_church ON offerings(church_id);
CREATE INDEX idx_offerings_congregacao ON offerings(congregacao_id);
CREATE INDEX idx_offerings_date ON offerings(date);

-- =====================================================
-- TABELA: despesas
-- =====================================================

CREATE TABLE despesas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  descricao TEXT NOT NULL,
  valor DECIMAL(10, 2) NOT NULL,
  data TIMESTAMPTZ NOT NULL,
  categoria TEXT,
  observacao TEXT,
  nota_fiscal_foto TEXT,
  codigo_manual TEXT,
  
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_despesas_church ON despesas(church_id);
CREATE INDEX idx_despesas_congregacao ON despesas(congregacao_id);
CREATE INDEX idx_despesas_data ON despesas(data);

-- =====================================================
-- TABELA: receitas
-- =====================================================

CREATE TABLE receitas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  descricao TEXT NOT NULL,
  valor DECIMAL(10, 2) NOT NULL,
  data TIMESTAMPTZ NOT NULL,
  categoria TEXT,
  observacao TEXT,
  codigo_manual TEXT,
  
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_receitas_church ON receitas(church_id);
CREATE INDEX idx_receitas_congregacao ON receitas(congregacao_id);
CREATE INDEX idx_receitas_data ON receitas(data);

-- =====================================================
-- TABELA: investimentos
-- =====================================================

CREATE TABLE investimentos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  descricao TEXT NOT NULL,
  valor DECIMAL(10, 2) NOT NULL,
  data TIMESTAMPTZ NOT NULL,
  categoria TEXT,
  codigo_manual TEXT,
  
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  congregacao_id UUID NOT NULL REFERENCES congregacoes(id) ON DELETE CASCADE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_investimentos_church ON investimentos(church_id);

-- =====================================================
-- TABELA: vendas (Assinaturas/Planos)
-- =====================================================

CREATE TABLE vendas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  data TIMESTAMPTZ DEFAULT NOW(),
  valor DECIMAL(10, 2) NOT NULL,
  status status_venda DEFAULT 'pendente',
  tipo_plano tipo_plano NOT NULL,
  descricao TEXT,
  gateway TEXT,
  external_id TEXT,
  vencimento TIMESTAMPTZ,
  renovacao_auto BOOLEAN DEFAULT false,
  upgrade_de_id UUID REFERENCES vendas(id) ON DELETE SET NULL,
  observacao TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_vendas_church ON vendas(church_id);
CREATE INDEX idx_vendas_status ON vendas(status);

-- =====================================================
-- TABELA: faturas
-- =====================================================

CREATE TABLE faturas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  venda_id UUID NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
  data TIMESTAMPTZ DEFAULT NOW(),
  valor DECIMAL(10, 2) NOT NULL,
  status status_fatura DEFAULT 'pendente',
  gateway TEXT,
  external_id TEXT,
  vencimento TIMESTAMPTZ,
  observacao TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_faturas_venda ON faturas(venda_id);

-- =====================================================
-- TABELA: permissoes
-- =====================================================

CREATE TABLE permissoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT UNIQUE NOT NULL,
  descricao TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_permissoes_nome ON permissoes(nome);

-- Tabela de junção: usuarios <-> permissoes
CREATE TABLE usuarios_permissoes (
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  permissao_id UUID NOT NULL REFERENCES permissoes(id) ON DELETE CASCADE,
  PRIMARY KEY (usuario_id, permissao_id)
);

-- =====================================================
-- TABELA: notificacoes
-- =====================================================

CREATE TABLE notificacoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  tipo TEXT NOT NULL,
  lida BOOLEAN DEFAULT false,
  data TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notificacoes_church ON notificacoes(church_id);
CREATE INDEX idx_notificacoes_usuario ON notificacoes(usuario_id);

-- =====================================================
-- TABELA: tokens_recuperacao_senha
-- =====================================================

CREATE TABLE tokens_recuperacao_senha (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token TEXT UNIQUE NOT NULL,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tokens_recuperacao_token ON tokens_recuperacao_senha(token);

-- =====================================================
-- TABELA: arquivos
-- =====================================================

CREATE TABLE arquivos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  url TEXT NOT NULL,
  tipo TEXT,
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_arquivos_church ON arquivos(church_id);

-- =====================================================
-- TABELA: logs_acesso
-- =====================================================

CREATE TABLE logs_acesso (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  acao TEXT NOT NULL,
  detalhes TEXT,
  ip TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_logs_acesso_church ON logs_acesso(church_id);
CREATE INDEX idx_logs_acesso_created_at ON logs_acesso(created_at);

-- =====================================================
-- TABELA: auditoria
-- =====================================================

CREATE TABLE auditoria (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  acao TEXT NOT NULL,
  usuario_id UUID,
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  superuser BOOLEAN DEFAULT false,
  detalhes TEXT,
  data_hora TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_auditoria_church ON auditoria(church_id);

-- =====================================================
-- TABELA: sermoes
-- =====================================================

CREATE TABLE sermoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  titulo TEXT NOT NULL,
  texto_base TEXT,
  conteudo TEXT,
  data TIMESTAMPTZ DEFAULT NOW(),
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  pastor_id UUID NOT NULL REFERENCES pastores(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sermoes_church ON sermoes(church_id);

-- =====================================================
-- TABELA: live_streams
-- =====================================================

CREATE TABLE live_streams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  descricao TEXT,
  url TEXT NOT NULL,
  agendada_em TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_live_streams_church ON live_streams(church_id);

-- =====================================================
-- TABELA: config_email
-- =====================================================

CREATE TABLE config_email (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church_id UUID UNIQUE NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  smtp_host TEXT NOT NULL,
  smtp_port INTEGER NOT NULL,
  smtp_user TEXT NOT NULL,
  smtp_pass TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABELA: webhooks
-- =====================================================

CREATE TABLE webhooks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tipo TEXT NOT NULL,
  payload JSONB NOT NULL,
  recebido_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_webhooks_tipo ON webhooks(tipo);

-- =====================================================
-- TRIGGERS: updated_at automático
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_churches_updated_at BEFORE UPDATE ON churches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_congregacoes_updated_at BEFORE UPDATE ON congregacoes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_celulas_updated_at BEFORE UPDATE ON celulas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FUNÇÕES AUXILIARES
-- =====================================================

-- Função para obter church_id do usuário autenticado
-- NOTA: Criada no schema public (não auth) por questões de permissão no Supabase
CREATE OR REPLACE FUNCTION public.get_user_church_id()
RETURNS UUID AS $$
  SELECT church_id FROM public.usuarios WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Configurar permissões (Princípio do Menor Privilégio)
REVOKE EXECUTE ON FUNCTION public.get_user_church_id() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_church_id() TO authenticated;

-- =====================================================
-- INSERIR DADOS INICIAIS
-- =====================================================

-- Inserir permissões básicas
INSERT INTO permissoes (nome, descricao) VALUES
  ('member.read', 'Ver membros'),
  ('member.create', 'Criar membros'),
  ('member.update', 'Editar membros'),
  ('member.delete', 'Deletar membros'),
  ('financial.read', 'Ver finanças'),
  ('financial.create', 'Lançar finanças'),
  ('financial.update', 'Editar finanças'),
  ('financial.delete', 'Deletar finanças'),
  ('reports.view', 'Ver relatórios'),
  ('church.admin', 'Administrar igreja');

-- =====================================================
-- COMENTÁRIOS
-- =====================================================

COMMENT ON TABLE churches IS 'Tabela principal de igrejas (multi-tenancy)';
COMMENT ON TABLE members IS 'Membros das congregações';
COMMENT ON TABLE celulas IS 'Células das congregações';
COMMENT ON TABLE offerings IS 'Ofertas e dízimos';
COMMENT ON TABLE despesas IS 'Despesas das congregações';
COMMENT ON TABLE vendas IS 'Assinaturas e planos das igrejas';
