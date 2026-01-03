import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Não precisamos redefinir Request.user - já está em @types/express/index.d.ts
// interface DecodedToken {
//   id: string; // Supabase usa UUID
//   church_id?: string;
//   perfil?: string;
//   congregacaoId?: number;
//   iat?: number;
//   exp?: number;
// }

export default function authMiddleware(perfisPermitidos: string[] = []) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Token não fornecido ou formato inválido' });
      return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      res.status(401).json({ error: 'Token não fornecido' });
      return;
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'segredo') as any;
      req.user = {
        id: String(decoded.id), // Converter para string (Supabase UUID)
        church_id: decoded.church_id,
        perfil: decoded.perfil,
        congregacaoId: decoded.congregacaoId,
        iat: decoded.iat,
        exp: decoded.exp
      };

      if (perfisPermitidos.length && decoded.perfil && !perfisPermitidos.includes(decoded.perfil)) {
        res.status(403).json({ error: 'Acesso negado para este perfil' });
        return;
      }

      next();
    } catch (err) {
      res.status(401).json({ error: 'Token inválido ou expirado' });
      return;
    }
  };
}