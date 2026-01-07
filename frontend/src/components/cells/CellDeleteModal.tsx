/**
 * 🗑️ Modal de Confirmação de Exclusão de Célula
 */

import { useState } from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';
import { Cell } from '../../types/cell';

interface CellDeleteModalProps {
  cell: Cell;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export default function CellDeleteModal({ cell, onConfirm, onClose }: CellDeleteModalProps) {
  const [loading, setLoading] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  async function handleConfirm() {
    if (confirmText !== cell.nome) return;
    
    try {
      setLoading(true);
      await onConfirm();
      onClose();
    } catch (error) {
      console.error('Erro ao excluir célula:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-red-500/30 rounded-2xl shadow-2xl max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-500/20 rounded-xl">
              <AlertTriangle className="text-red-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Excluir Célula</h3>
              <p className="text-sm text-gray-400">Esta ação não pode ser desfeita</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Warning Message */}
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
          <p className="text-red-300 text-sm mb-2">
            ⚠️ Ao excluir esta célula, você também irá:
          </p>
          <ul className="text-red-300 text-sm space-y-1 ml-4">
            <li>• Remover todos os membros vinculados</li>
            <li>• Excluir histórico de reuniões</li>
            <li>• Apagar registros de presença</li>
            <li>• Perder estatísticas e relatórios</li>
          </ul>
        </div>

        {/* Cell Info */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 mb-6">
          <p className="text-gray-400 text-sm mb-1">Célula a ser excluída:</p>
          <p className="text-white font-bold text-lg">{cell.nome}</p>
          {cell.lider_nome && (
            <p className="text-gray-400 text-sm mt-2">
              Líder: {cell.lider_nome}
            </p>
          )}
        </div>

        {/* Confirmation Input */}
        <div className="mb-6">
          <label className="block text-gray-300 text-sm mb-2">
            Digite o nome da célula para confirmar:
          </label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={cell.nome}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
          />
          {confirmText && confirmText !== cell.nome && (
            <p className="text-red-400 text-xs mt-2">
              O nome não corresponde
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading || confirmText !== cell.nome}
            className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                Excluindo...
              </>
            ) : (
              <>
                <Trash2 size={18} />
                Excluir Célula
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
