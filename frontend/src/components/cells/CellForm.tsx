/**
 * 📝 Formulário de Célula
 * 
 * Criar e editar células do Modelo Barnabé
 */

import { useState, useEffect } from 'react';
import { Cell } from '../../types/cell';
import { X, Save, Users, MapPin, Calendar } from 'lucide-react';

interface CellFormProps {
  cell?: Cell;
  onSave: (cell: Partial<Cell>) => Promise<void>;
  onClose: () => void;
}

const DIAS_SEMANA = [
  { value: 'domingo', label: 'Domingo' },
  { value: 'segunda', label: 'Segunda-feira' },
  { value: 'terca', label: 'Terça-feira' },
  { value: 'quarta', label: 'Quarta-feira' },
  { value: 'quinta', label: 'Quinta-feira' },
  { value: 'sexta', label: 'Sexta-feira' },
  { value: 'sabado', label: 'Sábado' }
];

export default function CellForm({ cell, onSave, onClose }: CellFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    nome: cell?.nome || '',
    lider_id: cell?.lider_id || '',
    dia_reuniao: cell?.dia_reuniao || 'quarta',
    horario_reuniao: cell?.horario_reuniao || '19:30',
    endereco: cell?.endereco || '',
    cidade: cell?.cidade || '',
    bairro: cell?.bairro || '',
    status: cell?.status || 'ativa',
    meta_membros: cell?.meta_membros || 12
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'meta_membros' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validações
    if (!formData.nome.trim()) {
      setError('Nome da célula é obrigatório');
      return;
    }
    
    if (!formData.lider_id) {
      setError('Selecione um líder');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSave(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar célula');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#1a1f2e] rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-white" />
            <h2 className="text-2xl font-bold text-white">
              {cell ? 'Editar Célula' : 'Nova Célula'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-900/20 border border-red-500 text-red-300 p-4 rounded-lg">
              ⚠️ {error}
            </div>
          )}

          {/* Nome e Líder */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Nome da Célula *
              </label>
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Ex: Célula da Paz"
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Líder *
              </label>
              <select
                name="lider_id"
                value={formData.lider_id}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                required
              >
                <option value="">Selecione o líder</option>
                {/* TODO: Buscar lista de líderes do backend */}
                <option value="temp-1">João Silva</option>
                <option value="temp-2">Maria Santos</option>
              </select>
            </div>
          </div>

          {/* Dia e Horário */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Dia da Reunião
              </label>
              <select
                name="dia_reuniao"
                value={formData.dia_reuniao}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              >
                {DIAS_SEMANA.map(dia => (
                  <option key={dia.value} value={dia.value}>
                    {dia.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Horário
              </label>
              <input
                type="time"
                name="horario_reuniao"
                value={formData.horario_reuniao}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Endereço */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Endereço da Reunião
            </label>
            <input
              type="text"
              name="endereco"
              value={formData.endereco}
              onChange={handleChange}
              placeholder="Rua, número, complemento"
              className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          {/* Cidade e Bairro */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Cidade
              </label>
              <input
                type="text"
                name="cidade"
                value={formData.cidade}
                onChange={handleChange}
                placeholder="Ex: São Paulo"
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Bairro
              </label>
              <input
                type="text"
                name="bairro"
                value={formData.bairro}
                onChange={handleChange}
                placeholder="Ex: Centro"
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Status e Meta */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              >
                <option value="ativa">✅ Ativa</option>
                <option value="multiplicacao">🚀 Em Multiplicação</option>
                <option value="inativa">⏸️ Inativa</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Meta de Membros
              </label>
              <input
                type="number"
                name="meta_membros"
                value={formData.meta_membros}
                onChange={handleChange}
                min="0"
                max="50"
                className="w-full px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {cell ? 'Atualizar' : 'Criar Célula'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
