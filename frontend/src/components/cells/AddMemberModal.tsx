/**
 * 👥 Modal para Adicionar Membros à Célula
 */

import { useState, useEffect } from 'react';
import { X, UserPlus, Search, Check } from 'lucide-react';

interface Member {
  id: string;
  nome: string;
  email?: string;
  telefone?: string;
  foto?: string;
  celula_id?: string;
  nivel?: string;
}

interface AddMemberModalProps {
  celulaId: string;
  celulaNome: string;
  currentMembers: string[]; // IDs dos membros já na célula
  onAdd: (memberIds: string[]) => Promise<void>;
  onClose: () => void;
}

export default function AddMemberModal({ 
  celulaId, 
  celulaNome, 
  currentMembers, 
  onAdd, 
  onClose 
}: AddMemberModalProps) {
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [availableMembers, setAvailableMembers] = useState<Member[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadAvailableMembers();
  }, []);

  async function loadAvailableMembers() {
    try {
      setSearching(true);
      // TODO: Implementar busca de membros disponíveis
      const response = await fetch('/api/membros?semCelula=true', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Filtrar membros que já estão na célula
        const filtered = data.filter((m: Member) => !currentMembers.includes(m.id));
        setAvailableMembers(filtered);
      }
    } catch (error) {
      console.error('Erro ao carregar membros:', error);
    } finally {
      setSearching(false);
    }
  }

  function toggleMember(memberId: string) {
    setSelectedMembers(prev => 
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  }

  async function handleAdd() {
    if (selectedMembers.length === 0) return;

    try {
      setLoading(true);
      await onAdd(selectedMembers);
      onClose();
    } catch (error) {
      console.error('Erro ao adicionar membros:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredMembers = availableMembers.filter(member =>
    member.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-purple-500/30 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <UserPlus className="text-purple-400" size={24} />
              Adicionar Membros
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              {celulaNome}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-gray-800">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou email..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        {/* Members List */}
        <div className="flex-1 overflow-y-auto p-6">
          {searching ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-500 border-t-transparent mx-auto mb-4" />
              <p className="text-gray-400">Carregando membros...</p>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-12">
              <UserPlus className="mx-auto text-gray-600 mb-4" size={48} />
              <p className="text-gray-400">
                {searchTerm 
                  ? 'Nenhum membro encontrado' 
                  : 'Nenhum membro disponível para adicionar'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredMembers.map(member => (
                <button
                  key={member.id}
                  onClick={() => toggleMember(member.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    selectedMembers.includes(member.id)
                      ? 'bg-purple-500/20 border-purple-500/50'
                      : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                  }`}
                >
                  {/* Checkbox */}
                  <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 ${
                    selectedMembers.includes(member.id)
                      ? 'bg-purple-500 border-purple-500'
                      : 'border-gray-600'
                  }`}>
                    {selectedMembers.includes(member.id) && (
                      <Check size={16} className="text-white" />
                    )}
                  </div>

                  {/* Avatar */}
                  {member.foto ? (
                    <img
                      src={member.foto}
                      alt={member.nome}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                      {member.nome.substring(0, 2).toUpperCase()}
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-white font-medium">{member.nome}</p>
                    {member.email && (
                      <p className="text-gray-400 text-sm">{member.email}</p>
                    )}
                    {member.nivel && (
                      <span className="inline-block mt-1 px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full">
                        {member.nivel}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-800 bg-gray-900/50">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-400 text-sm">
              {selectedMembers.length} {selectedMembers.length === 1 ? 'membro selecionado' : 'membros selecionados'}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleAdd}
              disabled={loading || selectedMembers.length === 0}
              className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Adicionando...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Adicionar {selectedMembers.length > 0 && `(${selectedMembers.length})`}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
