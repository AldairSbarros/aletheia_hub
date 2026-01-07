/**
 * 👥 Lista de Membros da Célula
 */

import { useState } from 'react';
import { Users, UserPlus, UserMinus, ArrowRight, Phone, Mail, Award } from 'lucide-react';

interface Member {
  id: string;
  nome: string;
  email?: string;
  telefone?: string;
  foto?: string;
  nivel?: string;
  data_entrada?: string;
}

interface CellMembersListProps {
  celulaId: string;
  celulaNome: string;
  members: Member[];
  onAddMember: () => void;
  onRemoveMember: (memberId: string) => Promise<void>;
  onTransferMember: (memberId: string) => void;
}

export default function CellMembersList({ 
  celulaId, 
  celulaNome, 
  members, 
  onAddMember, 
  onRemoveMember,
  onTransferMember 
}: CellMembersListProps) {
  const [loading, setLoading] = useState<string | null>(null);

  async function handleRemove(memberId: string, memberName: string) {
    if (!confirm(`Tem certeza que deseja remover ${memberName} desta célula?`)) {
      return;
    }

    try {
      setLoading(memberId);
      await onRemoveMember(memberId);
    } catch (error) {
      console.error('Erro ao remover membro:', error);
      alert('Erro ao remover membro. Tente novamente.');
    } finally {
      setLoading(null);
    }
  }

  const getNivelColor = (nivel?: string) => {
    switch (nivel?.toLowerCase()) {
      case 'novo_convertido':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'discipulo':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'lider_celula':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'lider_geracao':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'pastor':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getNivelLabel = (nivel?: string) => {
    const labels: Record<string, string> = {
      'novo_convertido': '🌱 Novo Convertido',
      'discipulo': '📖 Discípulo',
      'lider_celula': '👤 Líder de Célula',
      'lider_geracao': '👥 Líder de Geração',
      'pastor': '⛪ Pastor'
    };
    return labels[nivel?.toLowerCase() || ''] || nivel || 'Sem nível';
  };

  return (
    <div className="bg-gray-900 border border-purple-500/30 rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/20 rounded-xl">
            <Users className="text-purple-400" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Membros da Célula</h3>
            <p className="text-sm text-gray-400">{members.length} {members.length === 1 ? 'membro' : 'membros'}</p>
          </div>
        </div>
        <button
          onClick={onAddMember}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors"
        >
          <UserPlus size={18} />
          Adicionar
        </button>
      </div>

      {/* Members List */}
      {members.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-700 rounded-xl">
          <Users className="mx-auto text-gray-600 mb-4" size={48} />
          <p className="text-gray-400 mb-4">Nenhum membro nesta célula ainda</p>
          <button
            onClick={onAddMember}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors"
          >
            <UserPlus size={18} />
            Adicionar Primeiro Membro
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {members.map(member => (
            <div
              key={member.id}
              className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:border-purple-500/30 transition-all group"
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                {member.foto ? (
                  <img
                    src={member.foto}
                    alt={member.nome}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl">
                    {member.nome.substring(0, 2).toUpperCase()}
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h4 className="text-white font-bold text-lg">{member.nome}</h4>
                      {member.nivel && (
                        <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border mt-1 ${getNivelColor(member.nivel)}`}>
                          <Award size={12} />
                          {getNivelLabel(member.nivel)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1 mb-3">
                    {member.email && (
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Mail size={14} />
                        <span>{member.email}</span>
                      </div>
                    )}
                    {member.telefone && (
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Phone size={14} />
                        <span>{member.telefone}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onTransferMember(member.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded-lg text-sm font-medium transition-colors"
                    >
                      <ArrowRight size={14} />
                      Transferir
                    </button>
                    <button
                      onClick={() => handleRemove(member.id, member.nome)}
                      disabled={loading === member.id}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {loading === member.id ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-2 border-red-300 border-t-transparent" />
                          Removendo...
                        </>
                      ) : (
                        <>
                          <UserMinus size={14} />
                          Remover
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
