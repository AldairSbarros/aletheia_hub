import { Request, Response, NextFunction } from 'express';
import supabaseAdmin from '../config/supabase';

export interface AuthUser {
  id: string;
  email: string;
  church_id: string | null;
  perfil: string;
  type: 'devuser' | 'church' | 'usuario';
}

/**
 * Middleware de autenticação com Supabase
 * Valida token JWT do Supabase Auth
 */
export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ 
      error: 'Token não fornecido',
      message: 'Envie o token no formato: Authorization: Bearer <token>' 
    });
    return;
  }

  const token = authHeader.substring(7);
  
  try {
    // Verificar token com Supabase Auth
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    
    if (error || !user) {
      res.status(401).json({ 
        error: 'Token inválido',
        message: error?.message || 'Usuário não encontrado'
      });
      return;
    }

    // Buscar dados do usuário nas tabelas
    let authUser: AuthUser | null = null;

    // 1. Verificar se é DevUser
    const { data: devUser } = await supabaseAdmin
      .from('dev_users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (devUser) {
      authUser = {
        id: devUser.id,
        email: devUser.email,
        church_id: null,
        perfil: devUser.perfil,
        type: 'devuser'
      };
    } else {
      // 2. Verificar se é Church Admin
      const { data: church } = await supabaseAdmin
        .from('churches')
        .select('*')
        .eq('email', user.email!)
        .single();

      if (church) {
        authUser = {
          id: church.id,
          email: church.email,
          church_id: church.id,
          perfil: 'ADMIN',
          type: 'church'
        };
      } else {
        // 3. Verificar se é Usuario normal
        const { data: usuario } = await supabaseAdmin
          .from('usuarios')
          .select('*')
          .eq('id', user.id)
          .single();

        if (usuario) {
          authUser = {
            id: usuario.id,
            email: usuario.email,
            church_id: usuario.church_id,
            perfil: usuario.perfil,
            type: 'usuario'
          };
        }
      }
    }

    if (!authUser) {
      res.status(401).json({ 
        error: 'Usuário não autorizado',
        message: 'Usuário não encontrado no sistema'
      });
      return;
    }

    // Adicionar usuário na requisição
    req.user = {
      id: authUser.id,
      church_id: authUser.church_id || undefined,
      perfil: authUser.perfil,
      type: authUser.type
    };
    req.supabase = supabaseAdmin;
    
    next();
  } catch (err: any) {
    console.error('Erro na autenticação:', err);
    res.status(500).json({ 
      error: 'Erro no servidor',
      message: err.message 
    });
  }
}

/**
 * Middleware de autorização por perfil
 */
export function authorize(...allowedProfiles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Usuário não autenticado' });
      return;
    }
    
    if (allowedProfiles.length === 0) {
      next();
      return;
    }
    
    // DevUser tem acesso total
    if (req.user.type === 'devuser') {
      next();
      return;
    }
    
    if (req.user.perfil && !allowedProfiles.includes(req.user.perfil)) {
      res.status(403).json({ 
        error: 'Acesso negado',
        message: `Esta ação requer um dos perfis: ${allowedProfiles.join(', ')}`,
        yourProfile: req.user.perfil
      });
      return;
    }
    
    next();
  };
}

/**
 * Middleware para validar church_id
 */
export function validateChurch(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Usuário não autenticado' });
    return;
  }

  // DevUser não precisa de church_id
  if (req.user?.type === 'devuser') {
    next();
    return;
  }

  if (!req.user?.church_id) {
    res.status(400).json({ 
      error: 'Church ID não encontrado',
      message: 'Usuário não está associado a nenhuma igreja'
    });
    return;
  }

  next();
}
