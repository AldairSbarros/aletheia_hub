import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY!; // Service key para backend

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables: SUPABASE_URL and SUPABASE_SERVICE_KEY');
}

// Cliente Supabase (Service Role - acesso total, ignorando RLS)
// TODO: Gerar tipos do Supabase com: npx supabase gen types typescript --project-id YOUR_PROJECT_ID
export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Cliente Supabase com RLS (para operações de usuário)
export const createSupabaseClient = (accessToken?: string) => {
  if (!accessToken) {
    // Sem token = cliente anônimo (apenas leitura pública)
    return createClient(
      supabaseUrl,
      process.env.SUPABASE_ANON_KEY!
    );
  }

  // Com token = cliente autenticado (RLS ativo)
  return createClient(
    supabaseUrl,
    process.env.SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    }
  );
};

// Helper: obter church_id do usuário
export async function getUserChurchId(userId: string): Promise<string | null> {
  const { data } = await supabaseAdmin
    .from('usuarios')
    .select('church_id')
    .eq('id', userId)
    .single();
  
  return data?.church_id || null;
}

// Helper: verificar se é DevUser
export async function isDevUser(userId: string): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from('dev_users')
    .select('id')
    .eq('id', userId)
    .single();
  
  return !!data;
}

// Helper: verificar permissão
export async function hasPermission(userId: string, permissionName: string): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from('usuarios_permissoes')
    .select(`
      permissoes!inner(nome)
    `)
    .eq('usuario_id', userId)
    .eq('permissoes.nome', permissionName)
    .single();
  
  return !!data;
}

// Helper: verificar perfil
export async function hasProfile(userId: string, profile: string): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from('usuarios')
    .select('perfil')
    .eq('id', userId)
    .single();
  
  return data?.perfil === profile;
}

// Helper: log de acesso
export async function logAccess(params: {
  churchId?: string;
  usuarioId?: string;
  acao: string;
  detalhes?: string;
  ip?: string;
}) {
  await supabaseAdmin.from('logs_acesso').insert({
    church_id: params.churchId,
    usuario_id: params.usuarioId,
    acao: params.acao,
    detalhes: params.detalhes,
    ip: params.ip,
  });
}

// Helper: criar notificação
export async function createNotification(params: {
  churchId: string;
  usuarioId?: string;
  titulo: string;
  mensagem: string;
  tipo: string;
}) {
  await supabaseAdmin.from('notificacoes').insert({
    church_id: params.churchId,
    usuario_id: params.usuarioId,
    titulo: params.titulo,
    mensagem: params.mensagem,
    tipo: params.tipo,
  });
}

export default supabaseAdmin;
