/**
 * 🌳 Sistema de Discipulado 1:1
 */

import { useState, useEffect } from 'react';
import { Users, Plus, GitBranch, Calendar, MessageSquare } from 'lucide-react';

interface Discipleship {
  id: string;
  discipulador: { id: string; nome: string; foto?: string };
  discipulando: { id: string; nome: string; foto?: string };
  data_inicio: string;
  status: 'ativo' | 'concluido';
  encontros_count: number;
  ultimo_encontro?: string;
}

export default function DiscipleshipList() {
  const [discipleships, setDiscipleships] = useState<Discipleship[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'tree'>('list');

  useEffect(() => {
    loadDiscipleships();
  }, []);

  async function loadDiscipleships() {
    try {
      setLoading(true);
      const userId = localStorage.getItem('userId');
      const response = await fetch(`/api/discipulados/${userId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDiscipleships(data);
      }
    } catch (error) {
      console.error('Erro ao carregar discipulados:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Users className="text-purple-400" size={36} />
            Discipulado 1:1
          </h2>
          <p className="text-gray-400 mt-1">{discipleships.length} relacionamentos ativos</p>
        </div>
        <div className="flex gap-3">
          <div className="flex gap-2 bg-gray-800 p-1 rounded-xl">
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2 rounded-lg transition-all ${
                view === 'list' ? 'bg-purple-600 text-white' : 'text-gray-400'
              }`}
            >
              <Users size={18} />
            </button>
            <button
              onClick={() => setView('tree')}
              className={`px-4 py-2 rounded-lg transition-all ${
                view === 'tree' ? 'bg-purple-600 text-white' : 'text-gray-400'
              }`}
            >
              <GitBranch size={18} />
            </button>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors">
            <Plus size={20} />
            Novo Discipulado
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {discipleships.map(d => (
            <div key={d.id} className="bg-gray-900 border border-purple-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {d.discipulador.nome.substring(0, 2)}
                  </div>
                  <div>
                    <p className="text-white font-medium">{d.discipulador.nome}</p>
                    <p className="text-xs text-gray-400">Discipulador</p>
                  </div>
                </div>
                <div className="text-purple-400">→</div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                    {d.discipulando.nome.substring(0, 2)}
                  </div>
                  <div>
                    <p className="text-white font-medium">{d.discipulando.nome}</p>
                    <p className="text-xs text-gray-400">Discipulando</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  <span>{d.data_inicio}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare size={14} />
                  <span>{d.encontros_count} encontros</span>
                </div>
              </div>
              {d.ultimo_encontro && (
                <p className="text-xs text-gray-500 mt-2">Último encontro: {d.ultimo_encontro}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-900 border border-purple-500/30 rounded-2xl p-6">
          <div className="text-center py-12">
            <GitBranch className="mx-auto text-gray-600 mb-4" size={64} />
            <p className="text-gray-400">Árvore genealógica em desenvolvimento</p>
          </div>
        </div>
      )}
    </div>
  );
}
