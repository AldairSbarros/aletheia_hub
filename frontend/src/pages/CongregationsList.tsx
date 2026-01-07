import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';
import NeonButton from '../components/ui/NeonButton';
import { Building2, Plus, Edit, Trash2, Search, MapPin, Users, Phone, Mail, Network } from 'lucide-react';
import toast from 'react-hot-toast';

interface Congregation {
  id: string;
  nome: string;
  endereco?: string;
  cidade: string;
  estado: string;
  cep?: string;
  telefone?: string;
  email?: string;
  pastor_nome?: string;
  congregacao_mae_nome?: string;
  tipo: string;
  data_fundacao?: string;
  membros_count: number;
  status: string;
}

const CongregationsList: React.FC = () => {
  const navigate = useNavigate();
  const [congregacoes, setCongregacoes] = useState<Congregation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tipoFilter, setTipoFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');

  useEffect(() => {
    loadCongregacoes();
  }, [tipoFilter, statusFilter]);

  const loadCongregacoes = async () => {
    try {
      const churchId = localStorage.getItem('church_id');
      let url = `http://localhost:3001/api/congregacoes?church_id=${churchId}`;
      if (tipoFilter !== 'todos') url += `&tipo=${tipoFilter}`;
      if (statusFilter !== 'todos') url += `&status=${statusFilter}`;

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setCongregacoes(data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar congregações:', error);
      toast.error('Erro ao carregar congregações');
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, nome: string) => {
    if (window.confirm(`Tem certeza que deseja excluir a congregação "${nome}"?`)) {
      try {
        const response = await fetch(`http://localhost:3001/api/congregacoes/${id}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          toast.success('Congregação excluída com sucesso!');
          loadCongregacoes();
        } else {
          toast.error('Erro ao excluir congregação');
        }
      } catch (error) {
        console.error('Erro ao excluir congregação:', error);
        toast.error('Erro ao excluir congregação');
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { color: string; label: string }> = {
      ativa: { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Ativa' },
      inativa: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Inativa' },
      em_formacao: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', label: 'Em Formação' }
    };
    const badge = badges[status] || badges.ativa;
    return <span className={`px-3 py-1 rounded-full text-xs font-medium border ${badge.color}`}>{badge.label}</span>;
  };

  const getTipoBadge = (tipo: string) => {
    const badges: Record<string, { color: string; label: string }> = {
      sede: { color: 'bg-purple-500/20 text-purple-400', label: 'Sede' },
      congregacao: { color: 'bg-blue-500/20 text-blue-400', label: 'Congregação' },
      ponto_pregacao: { color: 'bg-cyan-500/20 text-cyan-400', label: 'Ponto de Pregação' },
      missao: { color: 'bg-orange-500/20 text-orange-400', label: 'Missão' }
    };
    const badge = badges[tipo] || badges.congregacao;
    return <span className={`px-2 py-1 rounded text-xs ${badge.color}`}>{badge.label}</span>;
  };

  const filteredCongregacoes = congregacoes.filter(cong =>
    cong.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cong.cidade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: congregacoes.length,
    ativas: congregacoes.filter(c => c.status === 'ativa').length,
    total_membros: congregacoes.reduce((sum, c) => sum + (c.membros_count || 0), 0),
    sedes: congregacoes.filter(c => c.tipo === 'sede').length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 p-6 flex items-center justify-center">
        <div className="text-white text-xl">Carregando congregações...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Congregações</h1>
            <p className="text-gray-300">Gerencie as congregações da igreja</p>
          </div>
          <NeonButton onClick={() => navigate('/hub/congregations/new')} className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Nova Congregação
          </NeonButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <GlassCard className="border-blue-500/30">
            <div className="flex items-center gap-3">
              <Building2 className="w-8 h-8 text-blue-400" />
              <div>
                <p className="text-gray-400 text-sm">Total</p>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="border-green-500/30">
            <div className="flex items-center gap-3">
              <Network className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-gray-400 text-sm">Ativas</p>
                <p className="text-2xl font-bold text-white">{stats.ativas}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="border-purple-500/30">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-purple-400" />
              <div>
                <p className="text-gray-400 text-sm">Total Membros</p>
                <p className="text-2xl font-bold text-white">{stats.total_membros}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="border-orange-500/30">
            <div className="flex items-center gap-3">
              <Building2 className="w-8 h-8 text-orange-400" />
              <div>
                <p className="text-gray-400 text-sm">Sedes</p>
                <p className="text-2xl font-bold text-white">{stats.sedes}</p>
              </div>
            </div>
          </GlassCard>
        </div>

        <GlassCard>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome ou cidade..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <select
              value={tipoFilter}
              onChange={(e) => setTipoFilter(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="todos">Todos os Tipos</option>
              <option value="sede">Sede</option>
              <option value="congregacao">Congregação</option>
              <option value="ponto_pregacao">Ponto de Pregação</option>
              <option value="missao">Missão</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="todos">Todos os Status</option>
              <option value="ativa">Ativa</option>
              <option value="inativa">Inativa</option>
              <option value="em_formacao">Em Formação</option>
            </select>
          </div>
        </GlassCard>

        {filteredCongregacoes.length === 0 ? (
          <GlassCard>
            <div className="text-center py-12 text-gray-400">
              <Building2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-xl mb-2">Nenhuma congregação encontrada</p>
              <p className="text-sm">
                {searchTerm || tipoFilter !== 'todos' || statusFilter !== 'todos'
                  ? 'Tente ajustar os filtros de busca'
                  : 'Comece cadastrando a primeira congregação'}
              </p>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCongregacoes.map((cong) => (
              <GlassCard key={cong.id} className="hover:border-blue-500/50 transition-all">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xl font-bold text-white flex-1">{cong.nome}</h3>
                    <div className="flex flex-col gap-2">
                      {getStatusBadge(cong.status)}
                      {getTipoBadge(cong.tipo)}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-400" />
                      <span>{cong.cidade} - {cong.estado}</span>
                    </div>

                    {cong.endereco && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-blue-400 mt-1" />
                        <span className="line-clamp-2">{cong.endereco}</span>
                      </div>
                    )}

                    {cong.telefone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-purple-400" />
                        <span>{cong.telefone}</span>
                      </div>
                    )}

                    {cong.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-orange-400" />
                        <span className="line-clamp-1">{cong.email}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-cyan-400" />
                      <span>{cong.membros_count || 0} membros</span>
                    </div>

                    {cong.pastor_nome && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-yellow-400" />
                        <span className="line-clamp-1">Pastor: {cong.pastor_nome}</span>
                      </div>
                    )}

                    {cong.congregacao_mae_nome && (
                      <div className="flex items-center gap-2">
                        <Network className="w-4 h-4 text-pink-400" />
                        <span className="line-clamp-1">Mãe: {cong.congregacao_mae_nome}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-gray-700">
                    <button
                      onClick={() => navigate(`/hub/congregations/edit/${cong.id}`)}
                      className="flex-1 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg transition-all flex items-center justify-center gap-2"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(cong.id, cong.nome)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all"
                      title="Excluir"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CongregationsList;
