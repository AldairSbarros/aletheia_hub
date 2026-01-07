import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Users,
  Calendar,
  Clock,
  TrendingUp,
  Award,
  Target,
  Phone,
  Mail,
  Home,
  Activity,
  CheckCircle,
  XCircle,
  User,
  GitBranch,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import GlassCard from '../ui/GlassCard';

interface CellDetailsProps {
  cellId: number;
  onClose: () => void;
}

interface Cell {
  id: number;
  nome: string;
  lider: {
    id: number;
    nome: string;
    foto?: string;
    telefone: string;
    email: string;
  };
  viceLider?: {
    id: number;
    nome: string;
    foto?: string;
    telefone: string;
  };
  anfitriao?: {
    nome: string;
    telefone: string;
  };
  endereco: {
    rua: string;
    numero: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
    complemento?: string;
  };
  diaSemana: string;
  horario: string;
  status: 'ativa' | 'inativa' | 'emFormacao';
  congregacao: string;
  dataInicio: string;
  membros: Array<{
    id: number;
    nome: string;
    foto?: string;
    cargo?: string;
    telefone: string;
    dataEntrada: string;
  }>;
  reunioes: Array<{
    id: number;
    data: string;
    tema: string;
    presentes: number;
    visitantes: number;
    conversoes: number;
  }>;
  multiplicacoes: Array<{
    id: number;
    celulaNova: string;
    liderNovo: string;
    data: string;
    membrosEnviados: number;
  }>;
  metas: {
    membros: number;
    frequencia: number;
    conversoes: number;
  };
  estatisticas: {
    totalMembros: number;
    mediaPresenca: number;
    taxaCrescimento: number;
    totalConversoes: number;
    totalMultiplicacoes: number;
    tempoAtiva: string;
  };
}

const TABS = [
  { id: 'info', label: 'Informações', icon: Home },
  { id: 'membros', label: 'Membros', icon: Users },
  { id: 'reunioes', label: 'Reuniões', icon: Calendar },
  { id: 'estatisticas', label: 'Estatísticas', icon: BarChart3 },
  { id: 'multiplicacoes', label: 'Multiplicações', icon: GitBranch },
  { id: 'metas', label: 'Metas', icon: Target },
];

const STATUS_CONFIG = {
  ativa: { label: 'Ativa', color: 'green', bgColor: 'bg-green-500/20' },
  inativa: { label: 'Inativa', color: 'red', bgColor: 'bg-red-500/20' },
  emFormacao: { label: 'Em Formação', color: 'yellow', bgColor: 'bg-yellow-500/20' },
};

export default function CellDetails({ cellId, onClose }: CellDetailsProps) {
  const [cell, setCell] = useState<Cell | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    fetchCellDetails();
  }, [cellId]);

  const fetchCellDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/celula/${cellId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setCell(data);
      } else {
        toast.error('Erro ao carregar detalhes da célula');
      }
    } catch (error) {
      console.error('Erro ao buscar célula:', error);
      toast.error('Erro ao carregar célula');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
        <div className="text-white text-lg">Carregando...</div>
      </div>
    );
  }

  if (!cell) {
    return null;
  }

  const statusConfig = STATUS_CONFIG[cell.status];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm p-4">
      <div className="min-h-screen flex items-start justify-center py-8">
        <div className="relative w-full max-w-6xl bg-gradient-to-br from-purple-900/90 via-blue-900/90 to-purple-900/90 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl">
          {/* Header */}
          <div className="relative p-6 border-b border-white/20">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>

            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white mb-2">{cell.nome}</h2>
                <p className="text-gray-300 mb-3">{cell.congregacao}</p>
                <div className="flex items-center gap-4 flex-wrap">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${statusConfig.bgColor} text-${statusConfig.color}-400`}
                  >
                    {statusConfig.label}
                  </span>
                  <span className="text-gray-400 text-sm flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {cell.diaSemana} às {cell.horario}
                  </span>
                  <span className="text-gray-400 text-sm flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {cell.estatisticas.totalMembros} membros
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-white/20 bg-white/5">
            <div className="flex overflow-x-auto">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'text-purple-400 border-b-2 border-purple-400'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6 max-h-[calc(100vh-300px)] overflow-y-auto">
            {/* Tab: Informações */}
            {activeTab === 'info' && (
              <div className="space-y-6">
                {/* Liderança */}
                <GlassCard>
                  <h3 className="text-lg font-semibold text-white mb-4">Liderança</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 rounded-lg">
                      <p className="text-gray-400 text-sm mb-2">Líder</p>
                      <div className="flex items-center gap-3">
                        {cell.lider.foto ? (
                          <img
                            src={cell.lider.foto}
                            alt={cell.lider.nome}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div>
                          <p className="text-white font-medium">{cell.lider.nome}</p>
                          <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Phone className="w-3 h-3" />
                            {cell.lider.telefone}
                          </div>
                          <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Mail className="w-3 h-3" />
                            {cell.lider.email}
                          </div>
                        </div>
                      </div>
                    </div>

                    {cell.viceLider && (
                      <div className="p-4 bg-white/5 rounded-lg">
                        <p className="text-gray-400 text-sm mb-2">Vice-Líder</p>
                        <div className="flex items-center gap-3">
                          {cell.viceLider.foto ? (
                            <img
                              src={cell.viceLider.foto}
                              alt={cell.viceLider.nome}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                              <User className="w-6 h-6 text-white" />
                            </div>
                          )}
                          <div>
                            <p className="text-white font-medium">{cell.viceLider.nome}</p>
                            <div className="flex items-center gap-2 text-gray-400 text-sm">
                              <Phone className="w-3 h-3" />
                              {cell.viceLider.telefone}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {cell.anfitriao && (
                      <div className="p-4 bg-white/5 rounded-lg">
                        <p className="text-gray-400 text-sm mb-2">Anfitrião</p>
                        <div>
                          <p className="text-white font-medium">{cell.anfitriao.nome}</p>
                          <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Phone className="w-3 h-3" />
                            {cell.anfitriao.telefone}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </GlassCard>

                {/* Localização */}
                <GlassCard>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-green-400" />
                    Localização
                  </h3>
                  <div className="space-y-2 text-gray-300">
                    <p>
                      {cell.endereco.rua}, {cell.endereco.numero}
                      {cell.endereco.complemento && ` - ${cell.endereco.complemento}`}
                    </p>
                    <p>
                      {cell.endereco.bairro} - {cell.endereco.cidade}/{cell.endereco.estado}
                    </p>
                    <p className="text-gray-400">CEP: {cell.endereco.cep}</p>
                  </div>
                </GlassCard>

                {/* Informações Adicionais */}
                <GlassCard>
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Informações Gerais
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-blue-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Data de Início</p>
                        <p className="text-white">
                          {new Date(cell.dataInicio).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-purple-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Tempo Ativa</p>
                        <p className="text-white">{cell.estatisticas.tempoAtiva}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-yellow-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Dia da Reunião</p>
                        <p className="text-white">{cell.diaSemana}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-green-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Horário</p>
                        <p className="text-white">{cell.horario}</p>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Tab: Membros */}
            {activeTab === 'membros' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">
                    Membros da Célula ({cell.membros.length})
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cell.membros.map((membro) => (
                    <div
                      key={membro.id}
                      className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {membro.foto ? (
                          <img
                            src={membro.foto}
                            alt={membro.nome}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-white font-medium">{membro.nome}</p>
                          {membro.cargo && (
                            <p className="text-purple-400 text-xs">{membro.cargo}</p>
                          )}
                          <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Phone className="w-3 h-3" />
                            {membro.telefone}
                          </div>
                          <p className="text-gray-500 text-xs mt-1">
                            Desde {new Date(membro.dataEntrada).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Reuniões */}
            {activeTab === 'reunioes' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Histórico de Reuniões ({cell.reunioes.length})
                </h3>

                {cell.reunioes.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    Nenhuma reunião registrada
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cell.reunioes.map((reuniao) => (
                      <div
                        key={reuniao.id}
                        className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-white font-medium">{reuniao.tema}</p>
                            <p className="text-gray-400 text-sm">
                              {new Date(reuniao.data).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1 text-green-400">
                            <CheckCircle className="w-4 h-4" />
                            {reuniao.presentes} presentes
                          </span>
                          <span className="flex items-center gap-1 text-blue-400">
                            <Users className="w-4 h-4" />
                            {reuniao.visitantes} visitantes
                          </span>
                          {reuniao.conversoes > 0 && (
                            <span className="flex items-center gap-1 text-yellow-400">
                              <Award className="w-4 h-4" />
                              {reuniao.conversoes} conversões
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Estatísticas */}
            {activeTab === 'estatisticas' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <GlassCard>
                    <div className="flex items-center gap-3">
                      <Users className="w-10 h-10 text-blue-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Total de Membros</p>
                        <p className="text-3xl font-bold text-white">
                          {cell.estatisticas.totalMembros}
                        </p>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="flex items-center gap-3">
                      <Activity className="w-10 h-10 text-green-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Média de Presença</p>
                        <p className="text-3xl font-bold text-white">
                          {cell.estatisticas.mediaPresenca}%
                        </p>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-10 h-10 text-purple-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Taxa de Crescimento</p>
                        <p className="text-3xl font-bold text-white">
                          {cell.estatisticas.taxaCrescimento > 0 ? '+' : ''}
                          {cell.estatisticas.taxaCrescimento}%
                        </p>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="flex items-center gap-3">
                      <Award className="w-10 h-10 text-yellow-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Total de Conversões</p>
                        <p className="text-3xl font-bold text-white">
                          {cell.estatisticas.totalConversoes}
                        </p>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="flex items-center gap-3">
                      <GitBranch className="w-10 h-10 text-cyan-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Multiplicações</p>
                        <p className="text-3xl font-bold text-white">
                          {cell.estatisticas.totalMultiplicacoes}
                        </p>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="flex items-center gap-3">
                      <Clock className="w-10 h-10 text-orange-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Tempo Ativa</p>
                        <p className="text-xl font-bold text-white">
                          {cell.estatisticas.tempoAtiva}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              </div>
            )}

            {/* Tab: Multiplicações */}
            {activeTab === 'multiplicacoes' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-cyan-400" />
                  Histórico de Multiplicações ({cell.multiplicacoes.length})
                </h3>

                {cell.multiplicacoes.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    Nenhuma multiplicação registrada ainda
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cell.multiplicacoes.map((mult) => (
                      <div
                        key={mult.id}
                        className="p-4 bg-white/5 rounded-lg border border-cyan-500/20"
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-cyan-500/20">
                            <GitBranch className="w-6 h-6 text-cyan-400" />
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-medium text-lg">
                              {mult.celulaNova}
                            </p>
                            <p className="text-gray-400 text-sm mb-2">
                              Líder: {mult.liderNovo}
                            </p>
                            <div className="flex items-center gap-4 text-sm">
                              <span className="text-gray-400">
                                {new Date(mult.data).toLocaleDateString('pt-BR')}
                              </span>
                              <span className="flex items-center gap-1 text-purple-400">
                                <Users className="w-4 h-4" />
                                {mult.membrosEnviados} membros enviados
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Metas */}
            {activeTab === 'metas' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-yellow-400" />
                  Metas da Célula
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <GlassCard>
                    <div className="text-center">
                      <Users className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                      <p className="text-gray-400 text-sm mb-2">Meta de Membros</p>
                      <p className="text-4xl font-bold text-white mb-2">
                        {cell.metas.membros}
                      </p>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${Math.min(
                              (cell.estatisticas.totalMembros / cell.metas.membros) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="text-gray-400 text-xs mt-2">
                        Atual: {cell.estatisticas.totalMembros} (
                        {Math.round(
                          (cell.estatisticas.totalMembros / cell.metas.membros) * 100
                        )}
                        %)
                      </p>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="text-center">
                      <Activity className="w-12 h-12 text-green-400 mx-auto mb-3" />
                      <p className="text-gray-400 text-sm mb-2">Meta de Frequência</p>
                      <p className="text-4xl font-bold text-white mb-2">
                        {cell.metas.frequencia}%
                      </p>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${Math.min(
                              (cell.estatisticas.mediaPresenca / cell.metas.frequencia) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="text-gray-400 text-xs mt-2">
                        Atual: {cell.estatisticas.mediaPresenca}% (
                        {Math.round(
                          (cell.estatisticas.mediaPresenca / cell.metas.frequencia) * 100
                        )}
                        %)
                      </p>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="text-center">
                      <Award className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
                      <p className="text-gray-400 text-sm mb-2">Meta de Conversões</p>
                      <p className="text-4xl font-bold text-white mb-2">
                        {cell.metas.conversoes}
                      </p>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-yellow-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${Math.min(
                              (cell.estatisticas.totalConversoes / cell.metas.conversoes) *
                                100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="text-gray-400 text-xs mt-2">
                        Atual: {cell.estatisticas.totalConversoes} (
                        {Math.round(
                          (cell.estatisticas.totalConversoes / cell.metas.conversoes) * 100
                        )}
                        %)
                      </p>
                    </div>
                  </GlassCard>
                </div>

                {/* Progress Summary */}
                <GlassCard>
                  <h4 className="text-white font-semibold mb-4">Resumo de Progresso</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Membros:</span>
                      <span
                        className={`font-bold ${
                          cell.estatisticas.totalMembros >= cell.metas.membros
                            ? 'text-green-400'
                            : 'text-yellow-400'
                        }`}
                      >
                        {cell.estatisticas.totalMembros >= cell.metas.membros ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Meta alcançada!
                          </span>
                        ) : (
                          `Faltam ${cell.metas.membros - cell.estatisticas.totalMembros}`
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Frequência:</span>
                      <span
                        className={`font-bold ${
                          cell.estatisticas.mediaPresenca >= cell.metas.frequencia
                            ? 'text-green-400'
                            : 'text-yellow-400'
                        }`}
                      >
                        {cell.estatisticas.mediaPresenca >= cell.metas.frequencia ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Meta alcançada!
                          </span>
                        ) : (
                          `Faltam ${(
                            cell.metas.frequencia - cell.estatisticas.mediaPresenca
                          ).toFixed(1)}%`
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Conversões:</span>
                      <span
                        className={`font-bold ${
                          cell.estatisticas.totalConversoes >= cell.metas.conversoes
                            ? 'text-green-400'
                            : 'text-yellow-400'
                        }`}
                      >
                        {cell.estatisticas.totalConversoes >= cell.metas.conversoes ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Meta alcançada!
                          </span>
                        ) : (
                          `Faltam ${
                            cell.metas.conversoes - cell.estatisticas.totalConversoes
                          }`
                        )}
                      </span>
                    </div>
                  </div>
                </GlassCard>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
