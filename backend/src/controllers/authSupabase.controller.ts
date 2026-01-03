import { Request, Response } from 'express';
import supabaseAdmin from '../config/supabase';
import bcrypt from 'bcryptjs';

/**
 * Login unificado com Supabase Auth
 */
export async function login(req: Request, res: Response) {
  try {
    const { email, senha } = req.body;
    
    if (!email || !senha) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios faltando',
        required: ['email', 'senha']
      });
    }

    // 1. Verificar credenciais no banco
    let userId: string | null = null;
    let userType: 'devuser' | 'church' | 'usuario' | null = null;
    let userData: any = null;

    // Verificar DevUser
    const { data: devUser } = await supabaseAdmin
      .from('dev_users')
      .select('*')
      .eq('email', email)
      .single();

    if (devUser && await bcrypt.compare(senha, devUser.senha)) {
      userId = devUser.id;
      userType = 'devuser';
      userData = devUser;
    }

    // Verificar Church
    if (!userId) {
      const { data: church } = await supabaseAdmin
        .from('churches')
        .select('*')
        .eq('email', email)
        .single();

      if (church && await bcrypt.compare(senha, church.password)) {
        userId = church.id;
        userType = 'church';
        userData = church;
      }
    }

    // Verificar Usuario
    if (!userId) {
      const { data: usuario } = await supabaseAdmin
        .from('usuarios')
        .select('*, churches!inner(status)')
        .eq('email', email)
        .eq('churches.status', 'ativa')
        .single();

      if (usuario && await bcrypt.compare(senha, usuario.senha)) {
        userId = usuario.id;
        userType = 'usuario';
        userData = usuario;
      }
    }

    if (!userId) {
      return res.status(401).json({ 
        error: 'Credenciais inválidas',
        message: 'Email ou senha incorretos'
      });
    }

    // 2. Criar sessão no Supabase Auth
    // Nota: Supabase Auth requer email+senha, então criamos token JWT manualmente
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: senha,
      email_confirm: true,
      user_metadata: {
        id: userId,
        type: userType,
        church_id: userData.church_id || userData.id,
      }
    });

    if (authError && authError.message.includes('already registered')) {
      // Usuário já existe, fazer sign in
      const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
        email: email,
        password: senha,
      });

      if (signInError) {
        return res.status(401).json({ 
          error: 'Erro ao fazer login',
          message: signInError.message 
        });
      }

      return res.json({
        access_token: signInData.session?.access_token || '',
        refresh_token: signInData.session?.refresh_token || '',
        user: {
          id: userId,
          email: email,
          type: userType,
          perfil: userData.perfil || 'ADMIN',
          church_id: userData.church_id || userData.id,
        }
      });
    }

    if (authError) {
      console.error('Erro ao criar usuário no Supabase Auth:', authError);
      return res.status(500).json({ 
        error: 'Erro ao autenticar',
        message: authError.message 
      });
    }

    // 3. Gerar token de acesso via admin API
    const { data: tokenData, error: tokenError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: email,
    });

    if (tokenError) {
      return res.status(500).json({ 
        error: 'Erro ao criar sessão',
        message: tokenError.message 
      });
    }

    // Para uma sessão real, você deveria usar signInWithPassword ou outro método
    // Aqui estamos usando uma abordagem simplificada
    res.json({
      access_token: tokenData.properties?.action_link || '',
      refresh_token: '',
      user: {
        id: userId,
        email: email,
        type: userType,
        perfil: userData.perfil || 'ADMIN',
        church_id: userData.church_id || userData.id,
        nome: userData.nome,
      }
    });

  } catch (error: any) {
    console.error('Erro no login:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Registro de novo usuário
 */
export async function register(req: Request, res: Response) {
  try {
    const { nome, email, senha, perfil, congregacao_id } = req.body;
    
    if (!nome || !email || !senha || !perfil) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios faltando',
        required: ['nome', 'email', 'senha', 'perfil']
      });
    }

    // Obter church_id do usuário autenticado
    const churchId = req.user?.church_id;
    
    if (!churchId) {
      return res.status(400).json({ 
        error: 'Church ID não encontrado',
        message: 'Faça login como administrador da igreja'
      });
    }

    // Verificar se email já existe
    const { data: existing } = await supabaseAdmin
      .from('usuarios')
      .select('id')
      .eq('email', email)
      .eq('church_id', churchId)
      .single();

    if (existing) {
      return res.status(400).json({ 
        error: 'Email já cadastrado',
        message: 'Este email já está em uso nesta igreja'
      });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(senha, 10);

    // Criar usuário
    const { data: usuario, error } = await supabaseAdmin
      .from('usuarios')
      .insert({
        nome,
        email,
        senha: hashedPassword,
        perfil: perfil as any,
        church_id: churchId,
        congregacao_id: congregacao_id || null,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Criar usuário no Supabase Auth
    await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: senha,
      email_confirm: true,
      user_metadata: {
        id: usuario.id,
        type: 'usuario',
        church_id: churchId,
      }
    });

    res.status(201).json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
    });

  } catch (error: any) {
    console.error('Erro no registro:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Logout
 */
export async function logout(req: Request, res: Response) {
  try {
    const token = req.headers.authorization?.substring(7);
    
    if (token) {
      await supabaseAdmin.auth.admin.signOut(token);
    }

    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error: any) {
    console.error('Erro no logout:', error);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: error.message 
    });
  }
}

/**
 * Verificar token
 */
export async function verificarToken(req: Request, res: Response) {
  res.json({
    valid: true,
    user: req.user
  });
}
