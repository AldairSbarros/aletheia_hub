-- =====================================================
-- EKLESIA HUB - ROW LEVEL SECURITY (RLS)
-- Políticas de segurança multi-tenancy
-- =====================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE churches ENABLE ROW LEVEL SECURITY;
ALTER TABLE dev_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pastores ENABLE ROW LEVEL SECURITY;
ALTER TABLE congregacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministerios ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministerios_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministerios_locais ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministerios_locais_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE celulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE reunioes_celula ENABLE ROW LEVEL SECURITY;
ALTER TABLE presencas_celula ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitantes_celula ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensagens_celula ENABLE ROW LEVEL SECURITY;
ALTER TABLE escola_lideres_turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE escola_turmas_alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE escola_lideres_modulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE escola_lideres_licoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE encontros ENABLE ROW LEVEL SECURITY;
ALTER TABLE encontros_participantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE encontros_discipulado ENABLE ROW LEVEL SECURITY;
ALTER TABLE offerings ENABLE ROW LEVEL SECURITY;
ALTER TABLE despesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE receitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE investimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE faturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios_permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens_recuperacao_senha ENABLE ROW LEVEL SECURITY;
ALTER TABLE arquivos ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs_acesso ENABLE ROW LEVEL SECURITY;
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE sermoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE config_email ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- FUNÇÕES AUXILIARES
-- =====================================================

-- Obter church_id do usuário autenticado
CREATE OR REPLACE FUNCTION public.get_user_church_id()
RETURNS UUID AS $$
DECLARE
  user_church_id UUID;
BEGIN
  -- Buscar church_id na tabela usuarios
  SELECT church_id INTO user_church_id
  FROM public.usuarios
  WHERE id = auth.uid();
  
  -- Se não encontrou em usuarios, verificar se é um DevUser (acesso total)
  IF user_church_id IS NULL THEN
    IF EXISTS (SELECT 1 FROM public.dev_users WHERE id = auth.uid()) THEN
      RETURN NULL; -- NULL = acesso a todas as churches
    END IF;
  END IF;
  
  RETURN user_church_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Configurar permissões
REVOKE EXECUTE ON FUNCTION public.get_user_church_id() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_church_id() TO authenticated;

-- Verificar se usuário é DevUser (super admin)
CREATE OR REPLACE FUNCTION public.is_dev_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM public.dev_users WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

REVOKE EXECUTE ON FUNCTION public.is_dev_user() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_dev_user() TO authenticated;

-- Verificar se usuário tem perfil específico
CREATE OR REPLACE FUNCTION public.has_profile(profile perfil_usuario)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.usuarios 
    WHERE id = auth.uid() AND perfil = profile
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

REVOKE EXECUTE ON FUNCTION public.has_profile(perfil_usuario) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_profile(perfil_usuario) TO authenticated;

-- Verificar se usuário tem permissão específica
CREATE OR REPLACE FUNCTION public.has_permission(perm_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.usuarios_permissoes up
    JOIN public.permissoes p ON up.permissao_id = p.id
    WHERE up.usuario_id = auth.uid() AND p.nome = perm_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

REVOKE EXECUTE ON FUNCTION public.has_permission(TEXT) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_permission(TEXT) TO authenticated;

-- =====================================================
-- POLÍTICAS: churches
-- =====================================================

-- DevUsers veem todas as churches
CREATE POLICY "DevUsers see all churches"
ON churches FOR SELECT
USING (is_dev_user());

-- Usuários veem apenas sua própria church
CREATE POLICY "Users see own church"
ON churches FOR SELECT
USING (id = get_user_church_id());

-- Apenas DevUsers podem criar churches
CREATE POLICY "Only DevUsers can create churches"
ON churches FOR INSERT
WITH CHECK (is_dev_user());

-- DevUsers e Admins da church podem atualizar
CREATE POLICY "DevUsers and Admins can update churches"
ON churches FOR UPDATE
USING (
  is_dev_user() OR 
  (id = get_user_church_id() AND has_profile('ADMIN'))
);

-- Apenas DevUsers podem deletar churches
CREATE POLICY "Only DevUsers can delete churches"
ON churches FOR DELETE
USING (is_dev_user());

-- =====================================================
-- POLÍTICAS: dev_users
-- =====================================================

-- Apenas DevUsers veem outros DevUsers
CREATE POLICY "Only DevUsers see dev_users"
ON dev_users FOR ALL
USING (is_dev_user());

-- =====================================================
-- POLÍTICAS: congregacoes
-- =====================================================

CREATE POLICY "Users see congregacoes from own church"
ON congregacoes FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Admins and Dirigentes can manage congregacoes"
ON congregacoes FOR ALL
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Dirigente')))
);

-- =====================================================
-- POLÍTICAS: usuarios
-- =====================================================

CREATE POLICY "Users see usuarios from own church"
ON usuarios FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Admins can manage usuarios"
ON usuarios FOR ALL
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND has_profile('ADMIN'))
);

-- =====================================================
-- POLÍTICAS: members
-- =====================================================

CREATE POLICY "Users see members from own church"
ON members FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Authorized users can manage members"
ON members FOR INSERT
WITH CHECK (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Dirigente') OR has_profile('Secretario')))
);

CREATE POLICY "Authorized users can update members"
ON members FOR UPDATE
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Dirigente') OR has_profile('Secretario')))
);

CREATE POLICY "Admins and Dirigentes can delete members"
ON members FOR DELETE
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Dirigente')))
);

-- =====================================================
-- POLÍTICAS: celulas
-- =====================================================

CREATE POLICY "Users see celulas from own church"
ON celulas FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Authorized users can manage celulas"
ON celulas FOR ALL
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Dirigente') OR has_profile('Pastor')))
);

-- =====================================================
-- POLÍTICAS: reunioes_celula
-- =====================================================

CREATE POLICY "Users see reunioes from own church"
ON reunioes_celula FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Authorized users can manage reunioes"
ON reunioes_celula FOR ALL
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

-- =====================================================
-- POLÍTICAS: presencas_celula
-- =====================================================

CREATE POLICY "Users see presencas from own church"
ON presencas_celula FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Authorized users can manage presencas"
ON presencas_celula FOR ALL
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

-- =====================================================
-- POLÍTICAS: offerings (Finanças)
-- =====================================================

CREATE POLICY "Users see offerings from own church"
ON offerings FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Authorized users can create offerings"
ON offerings FOR INSERT
WITH CHECK (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Tesoureiro') OR has_profile('Secretario')))
);

CREATE POLICY "Authorized users can update offerings"
ON offerings FOR UPDATE
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Tesoureiro')))
);

CREATE POLICY "Admins and Tesoureiros can delete offerings"
ON offerings FOR DELETE
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Tesoureiro')))
);

-- =====================================================
-- POLÍTICAS: despesas
-- =====================================================

CREATE POLICY "Users see despesas from own church"
ON despesas FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Authorized users can manage despesas"
ON despesas FOR ALL
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Tesoureiro')))
);

-- =====================================================
-- POLÍTICAS: receitas
-- =====================================================

CREATE POLICY "Users see receitas from own church"
ON receitas FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Authorized users can manage receitas"
ON receitas FOR ALL
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (has_profile('ADMIN') OR has_profile('Tesoureiro')))
);

-- =====================================================
-- POLÍTICAS: investimentos
-- =====================================================

CREATE POLICY "Users see investimentos from own church"
ON investimentos FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Admins can manage investimentos"
ON investimentos FOR ALL
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND has_profile('ADMIN'))
);

-- =====================================================
-- POLÍTICAS: vendas e faturas
-- =====================================================

CREATE POLICY "Users see vendas from own church"
ON vendas FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Only DevUsers manage vendas"
ON vendas FOR ALL
USING (is_dev_user());

CREATE POLICY "Users see faturas from own church"
ON faturas FOR SELECT
USING (
  is_dev_user() OR 
  EXISTS (
    SELECT 1 FROM vendas 
    WHERE vendas.id = faturas.venda_id 
    AND vendas.church_id = get_user_church_id()
  )
);

-- =====================================================
-- POLÍTICAS: notificacoes
-- =====================================================

CREATE POLICY "Users see own notificacoes"
ON notificacoes FOR SELECT
USING (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND 
   (usuario_id = auth.uid() OR usuario_id IS NULL))
);

CREATE POLICY "Admins can create notificacoes"
ON notificacoes FOR INSERT
WITH CHECK (
  is_dev_user() OR 
  (church_id = get_user_church_id() AND has_profile('ADMIN'))
);

-- =====================================================
-- POLÍTICAS: logs_acesso e auditoria
-- =====================================================

CREATE POLICY "Users see logs from own church"
ON logs_acesso FOR SELECT
USING (
  is_dev_user() OR 
  church_id = get_user_church_id()
);

CREATE POLICY "Anyone can insert logs"
ON logs_acesso FOR INSERT
WITH CHECK (true);

CREATE POLICY "Only DevUsers see auditoria"
ON auditoria FOR SELECT
USING (is_dev_user());

CREATE POLICY "Anyone can insert auditoria"
ON auditoria FOR INSERT
WITH CHECK (true);

-- =====================================================
-- POLÍTICAS: Tabelas genéricas (escola, encontros, etc)
-- =====================================================

-- Aplicar política padrão para todas as tabelas com church_id
DO $$
DECLARE
  table_name TEXT;
BEGIN
  FOR table_name IN 
    SELECT tablename FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename IN (
      'ministerios', 'ministerios_locais', 
      'escola_lideres_turmas', 'escola_lideres_modulos', 'escola_lideres_licoes',
      'encontros', 'encontros_discipulado',
      'visitantes_celula', 'mensagens_celula',
      'pastores', 'sermoes', 'live_streams',
      'arquivos', 'config_email'
    )
  LOOP
    EXECUTE format('
      CREATE POLICY "%I_users_see_own_church"
      ON %I FOR SELECT
      USING (is_dev_user() OR church_id = get_user_church_id())
    ', table_name, table_name);
    
    EXECUTE format('
      CREATE POLICY "%I_authorized_manage"
      ON %I FOR ALL
      USING (
        is_dev_user() OR 
        (church_id = get_user_church_id() AND 
         (has_profile(''ADMIN'') OR has_profile(''Dirigente'')))
      )
    ', table_name, table_name);
  END LOOP;
END $$;

-- =====================================================
-- POLÍTICAS: Permissões (leitura pública)
-- =====================================================

CREATE POLICY "Authenticated users see permissoes"
ON permissoes FOR SELECT
USING (auth.uid() IS NOT NULL);

-- =====================================================
-- POLÍTICAS: webhooks (apenas DevUsers)
-- =====================================================

CREATE POLICY "Only DevUsers manage webhooks"
ON webhooks FOR ALL
USING (is_dev_user());

-- =====================================================
-- COMENTÁRIOS
-- =====================================================

COMMENT ON FUNCTION get_user_church_id() IS 'Retorna church_id do usuário autenticado';
COMMENT ON FUNCTION is_dev_user() IS 'Verifica se usuário é DevUser (super admin)';
COMMENT ON FUNCTION has_profile(perfil_usuario) IS 'Verifica se usuário tem perfil específico';
COMMENT ON FUNCTION has_permission(TEXT) IS 'Verifica se usuário tem permissão específica';
