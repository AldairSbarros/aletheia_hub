import 'express';
import { SupabaseClient } from '@supabase/supabase-js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string; // Supabase usa UUID string
        church_id?: string;
        perfil?: string;
        type?: string; // 'devuser' | 'user'
        congregacaoId?: number;
        iat?: number;
        exp?: number;
      };
      supabase?: SupabaseClient;
    }
  }
}