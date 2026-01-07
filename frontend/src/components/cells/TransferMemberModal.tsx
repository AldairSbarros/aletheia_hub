/**
 * 🔄 Modal de Transferência de Membro
 */

import { useState, useEffect } from 'react';
import { X, ArrowRight, Users } from 'lucide-react';

interface Cell {
  id: string;
  nome: string;
  lider_nome?: string;
  membros_count?: number;
}

interface Member {
  id: string;
  nome: string;
  foto?: string;
  nivel?: string;
}

interface TransferMemberModalProps {
  member: Member;
  currentCellId: string;
  currentCellName: string;
  onTransfer: (targetCellId: string) => Promise<void>;
  onClose: () => void;
}

export default function TransferMemberModal({ 
  member, 
  currentCellId, 
  currentCellName, 
  onTransfer, 
  onClose 
}: TransferMemberModalProps) {
  const [loading, setLoading] = useState(false);
  const [cells, setCells] = useState<Cell[]>([]);
  const [selectedCell, setSelectedCell] = useState<string>('');
  const [loadingCells, setLoadingCells] = useState(true);

  useEffect(() => {
    loadCells();
  }, []);

  async function loadCells() {
    try {
      setLoadingCells(true);
      const response = await fetch('/api/celulas', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Filtrar célula atual
        const filtered = data.filter((c: Cell) => c.id !== currentCellId && c.status === 'ativa');
        setCells(filtered);
      }
    } catch (error) {
      console.error('Erro ao carregar células:', error);
    } finally {
      setLoadingCells(false);
    }
  }

  async function handleTransfer() {
    if (!selectedCell) return;

    try {
      setLoading(true);
      await onTransfer(selectedCell);
      onClose();
    } catch (error) {
      console.error('Erro ao transferir membro:', error);
      alert('Erro ao transferir membro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  const selectedCellData = cells.find(c => c.id === selectedCell);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-blue-500/30 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 sticky top-0 bg-gray-900 z-10">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <ArrowRight className="text-blue-400" size={24} />
              Transferir Membro
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              Mover de {currentCellName} para outra célula
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Member Info */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
            <p className="text-gray-400 text-sm mb-3">Membro a ser transferido:</p>
            <div className="flex items-center gap-4">
              {member.foto ? (
                <img
                  src={member.foto}
                  alt={member.nome}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xl">
                  {member.nome.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-white font-bold text-lg">{member.nome}</p>
                {member.nivel && (
                  <span className="inline-block mt-1 px-3 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full">
                    {member.nivel}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Target Cells */}
          <div>
            <label className="block text-gray-300 font-medium mb-3">
              Selecione a célula de destino:
            </label>
            
            {loadingCells ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mx-auto mb-4" />
                <p className="text-gray-400">Carregando células...</p>
              </div>
            ) : cells.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-700 rounded-xl">
                <Users className="mx-auto text-gray-600 mb-4" size={48} />
                <p className="text-gray-400">Nenhuma outra célula disponível</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {cells.map(cell => (
                  <button
                    key={cell.id}
                    onClick={() => setSelectedCell(cell.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      selectedCell === cell.id
                        ? 'bg-blue-500/20 border-blue-500/50'
                        : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selectedCell === cell.id
                          ? 'bg-blue-500 border-blue-500'
                          : 'border-gray-600'
                      }`}>
                        {selectedCell === cell.id && (
                          <div className="w-2 h-2 bg-white rounded-full" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium">{cell.nome}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                          {cell.lider_nome && (
                            <span>Líder: {cell.lider_nome}</span>
                          )}
                          {cell.membros_count !== undefined && (
                            <span>{cell.membros_count} membros</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Transfer Preview */}
          {selectedCell && selectedCellData && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <p className="text-blue-300 text-sm mb-2">
                📝 Resumo da transferência:
              </p>
              <div className="flex items-center gap-2 text-white">
                <span className="font-medium">{currentCellName}</span>
                <ArrowRight size={20} className="text-blue-400" />
                <span className="font-medium">{selectedCellData.nome}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-800 bg-gray-900/50">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleTransfer}
              disabled={loading || !selectedCell}
              className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Transferindo...
                </>
              ) : (
                <>
                  <ArrowRight size={18} />
                  Confirmar Transferência
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
