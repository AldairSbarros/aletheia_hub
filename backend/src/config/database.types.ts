// Tipos TypeScript gerados automaticamente do schema Supabase
// Execute: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/config/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      churches: {
        Row: {
          id: string
          nome: string
          email: string
          password: string
          logo: string | null
          endereco_rua: string | null
          endereco_numero: string | null
          endereco_bairro: string | null
          endereco_cidade: string | null
          endereco_estado: string | null
          endereco_cep: string | null
          endereco_latitude: number | null
          endereco_longitude: number | null
          pastor_principal_id: string | null
          status: 'ativa' | 'inativa' | 'trial' | 'suspensa'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          email: string
          password: string
          logo?: string | null
          endereco_rua?: string | null
          endereco_numero?: string | null
          endereco_bairro?: string | null
          endereco_cidade?: string | null
          endereco_estado?: string | null
          endereco_cep?: string | null
          endereco_latitude?: number | null
          endereco_longitude?: number | null
          pastor_principal_id?: string | null
          status?: 'ativa' | 'inativa' | 'trial' | 'suspensa'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nome?: string
          email?: string
          password?: string
          logo?: string | null
          pastor_principal_id?: string | null
          status?: 'ativa' | 'inativa' | 'trial' | 'suspensa'
          updated_at?: string
        }
      }
      congregacoes: {
        Row: {
          id: string
          nome: string
          church_id: string
          endereco: string | null
          telefone: string | null
          latitude: number | null
          longitude: number | null
          pastor_dirigente_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          church_id: string
          endereco?: string | null
          telefone?: string | null
          latitude?: number | null
          longitude?: number | null
          pastor_dirigente_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          nome?: string
          endereco?: string | null
          telefone?: string | null
          pastor_dirigente_id?: string | null
          updated_at?: string
        }
      }
      usuarios: {
        Row: {
          id: string
          nome: string
          email: string
          senha: string
          perfil: 'ADMIN' | 'Dirigente' | 'Tesoureiro' | 'Secretario' | 'Pastor'
          church_id: string
          congregacao_id: string | null
          ativo: boolean
          token_temporario: string | null
          whatsapp: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          email: string
          senha: string
          perfil: 'ADMIN' | 'Dirigente' | 'Tesoureiro' | 'Secretario' | 'Pastor'
          church_id: string
          congregacao_id?: string | null
          ativo?: boolean
          token_temporario?: string | null
          whatsapp?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          nome?: string
          email?: string
          senha?: string
          perfil?: 'ADMIN' | 'Dirigente' | 'Tesoureiro' | 'Secretario' | 'Pastor'
          ativo?: boolean
          whatsapp?: string | null
          updated_at?: string
        }
      }
      members: {
        Row: {
          id: string
          nome: string
          telefone: string | null
          email: string | null
          senha: string | null
          church_id: string
          congregacao_id: string
          endereco_rua: string | null
          endereco_numero: string | null
          endereco_bairro: string | null
          endereco_cidade: string | null
          endereco_estado: string | null
          endereco_cep: string | null
          endereco_latitude: number | null
          endereco_longitude: number | null
          data_nascimento: string | null
          whatsapp: string | null
          celula_id: string | null
          discipulador_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          telefone?: string | null
          email?: string | null
          senha?: string | null
          church_id: string
          congregacao_id: string
          endereco_rua?: string | null
          endereco_numero?: string | null
          endereco_bairro?: string | null
          endereco_cidade?: string | null
          endereco_estado?: string | null
          endereco_cep?: string | null
          endereco_latitude?: number | null
          endereco_longitude?: number | null
          data_nascimento?: string | null
          whatsapp?: string | null
          celula_id?: string | null
          discipulador_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          nome?: string
          telefone?: string | null
          email?: string | null
          celula_id?: string | null
          discipulador_id?: string | null
          updated_at?: string
        }
      }
      celulas: {
        Row: {
          id: string
          nome: string
          tipo: string | null
          church_id: string
          congregacao_id: string
          lider_id: string | null
          anfitriao_id: string | null
          local: string | null
          dia_semana: string | null
          horario: string | null
          latitude: number | null
          longitude: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          tipo?: string | null
          church_id: string
          congregacao_id: string
          lider_id?: string | null
          anfitriao_id?: string | null
          local?: string | null
          dia_semana?: string | null
          horario?: string | null
          latitude?: number | null
          longitude?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          nome?: string
          tipo?: string | null
          lider_id?: string | null
          anfitriao_id?: string | null
          local?: string | null
          dia_semana?: string | null
          horario?: string | null
          updated_at?: string
        }
      }
      offerings: {
        Row: {
          id: string
          type: string
          value: number
          date: string
          service: string | null
          receipt_photo: string | null
          numero_recibo: string | null
          church_id: string
          congregacao_id: string
          member_id: string
          usuario_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          type: string
          value: number
          date: string
          service?: string | null
          receipt_photo?: string | null
          numero_recibo?: string | null
          church_id: string
          congregacao_id: string
          member_id: string
          usuario_id?: string | null
          created_at?: string
        }
        Update: {
          type?: string
          value?: number
          date?: string
          receipt_photo?: string | null
        }
      }
      despesas: {
        Row: {
          id: string
          descricao: string
          valor: number
          data: string
          categoria: string | null
          observacao: string | null
          nota_fiscal_foto: string | null
          codigo_manual: string | null
          church_id: string
          congregacao_id: string
          created_at: string
        }
        Insert: {
          id?: string
          descricao: string
          valor: number
          data: string
          categoria?: string | null
          observacao?: string | null
          nota_fiscal_foto?: string | null
          codigo_manual?: string | null
          church_id: string
          congregacao_id: string
          created_at?: string
        }
        Update: {
          descricao?: string
          valor?: number
          data?: string
          categoria?: string | null
          observacao?: string | null
        }
      }
      // ... outros tipos (adicione conforme necessário)
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_church_id: {
        Args: Record<PropertyKey, never>
        Returns: string | null
      }
      is_dev_user: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_profile: {
        Args: {
          profile: 'ADMIN' | 'Dirigente' | 'Tesoureiro' | 'Secretario' | 'Pastor'
        }
        Returns: boolean
      }
      has_permission: {
        Args: {
          perm_name: string
        }
        Returns: boolean
      }
    }
    Enums: {
      perfil_usuario: 'ADMIN' | 'Dirigente' | 'Tesoureiro' | 'Secretario' | 'Pastor'
      status_church: 'ativa' | 'inativa' | 'trial' | 'suspensa'
      tipo_plano: 'mensal' | 'anual' | 'trial' | 'vitalicio'
      status_venda: 'pago' | 'pendente' | 'cancelado' | 'expirado'
      status_fatura: 'paga' | 'pendente' | 'cancelada'
    }
  }
}
