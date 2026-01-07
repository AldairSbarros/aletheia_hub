/**
 * 📊 Dashboard de Células com Gráficos
 * 
 * Visualização de estatísticas e crescimento das células
 */

import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, Users, UserPlus, Award, Calendar } from 'lucide-react';

interface DashboardStats {
  totalCells: number;
  activeCells: number;
  totalMembers: number;
  newConverts: number;
  leaders: number;
  growth: Array<{ month: string; members: number; cells: number }>;
  levelDistribution: Array<{ nivel: string; count: number }>;
  attendanceByMonth: Array<{ month: string; attendance: number }>;
}

export default function CellsDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'3m' | '6m' | '12m'>('6m');

  useEffect(() => {
    loadStats();
  }, [timeRange]);

  async function loadStats() {
    try {
      setLoading(true);
      // TODO: Implementar chamada real à API
      const response = await fetch(`/api/dashboard/celulas?range=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        // Dados mockados para desenvolvimento
        setStats({
          totalCells: 12,
          activeCells: 10,
          totalMembers: 145,
          newConverts: 23,
          leaders: 15,
          growth: [
            { month: 'Jan', members: 98, cells: 8 },
            { month: 'Fev', members: 105, cells: 9 },
            { month: 'Mar', members: 118, cells: 9 },
            { month: 'Abr', members: 127, cells: 10 },
            { month: 'Mai', members: 138, cells: 11 },
            { month: 'Jun', members: 145, cells: 12 }
          ],
          levelDistribution: [
            { nivel: 'Novo Convertido', count: 23 },
            { nivel: 'Discípulo', count: 67 },
            { nivel: 'Líder de Célula', count: 32 },
            { nivel: 'Líder de Geração', count: 15 },
            { nivel: 'Pastor', count: 8 }
          ],
          attendanceByMonth: [
            { month: 'Jan', attendance: 78 },
            { month: 'Fev', attendance: 82 },
            { month: 'Mar', attendance: 85 },
            { month: 'Abr', attendance: 88 },
            { month: 'Mai', attendance: 91 },
            { month: 'Jun', attendance: 93 }
          ]
        });
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4" />
          <p className="text-gray-400">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">
            📊 Dashboard de Células
          </h2>
          <p className="text-gray-400">
            Acompanhe o crescimento e saúde das células
          </p>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex gap-2 bg-gray-800 p-1 rounded-xl">
          {[
            { value: '3m', label: '3 meses' },
            { value: '6m', label: '6 meses' },
            { value: '12m', label: '12 meses' }
          ].map(option => (
            <button
              key={option.value}
              onClick={() => setTimeRange(option.value as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                timeRange === option.value
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Células Ativas</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.activeCells}</p>
              <p className="text-xs text-purple-300 mt-1">de {stats.totalCells} totais</p>
            </div>
            <Users className="text-purple-400" size={32} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 border border-blue-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Discípulos</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.totalMembers}</p>
              <p className="text-xs text-blue-300 mt-1">+12% vs mês anterior</p>
            </div>
            <TrendingUp className="text-blue-400" size={32} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-900/50 to-green-800/30 border border-green-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Novos Convertidos</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.newConverts}</p>
              <p className="text-xs text-green-300 mt-1">últimos 30 dias</p>
            </div>
            <UserPlus className="text-green-400" size={32} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-900/50 to-orange-800/30 border border-orange-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Líderes Formados</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.leaders}</p>
              <p className="text-xs text-orange-300 mt-1">em treinamento</p>
            </div>
            <Award className="text-orange-400" size={32} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-900/50 to-pink-800/30 border border-pink-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Taxa Presença</p>
              <p className="text-3xl font-bold text-white mt-1">
                {stats.attendanceByMonth[stats.attendanceByMonth.length - 1]?.attendance || 0}%
              </p>
              <p className="text-xs text-pink-300 mt-1">média mensal</p>
            </div>
            <Calendar className="text-pink-400" size={32} />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Chart */}
        <div className="bg-gray-900 border border-purple-500/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="text-purple-400" size={24} />
            Crescimento de Membros e Células
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.growth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="members"
                stroke="#8b5cf6"
                strokeWidth={2}
                name="Membros"
                dot={{ fill: '#8b5cf6', r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="cells"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Células"
                dot={{ fill: '#3b82f6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Level Distribution Pie Chart */}
        <div className="bg-gray-900 border border-purple-500/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Award className="text-orange-400" size={24} />
            Distribuição por Nível
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.levelDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ nivel, percent }) => `${nivel}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="count"
              >
                {stats.levelDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Attendance Chart */}
        <div className="bg-gray-900 border border-purple-500/30 rounded-2xl p-6 lg:col-span-2">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Calendar className="text-pink-400" size={24} />
            Taxa de Presença Mensal
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.attendanceByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar
                dataKey="attendance"
                fill="#ec4899"
                radius={[8, 8, 0, 0]}
                name="Presença (%)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
          <p className="text-green-300 font-medium mb-2">✅ Ponto Forte</p>
          <p className="text-gray-300 text-sm">
            Taxa de presença acima de 90% nos últimos 3 meses
          </p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
          <p className="text-blue-300 font-medium mb-2">📈 Crescimento</p>
          <p className="text-gray-300 text-sm">
            +12% de novos discípulos em relação ao mês anterior
          </p>
        </div>
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
          <p className="text-orange-300 font-medium mb-2">⚠️ Atenção</p>
          <p className="text-gray-300 text-sm">
            2 células próximas de multiplicar (meta: 12 membros)
          </p>
        </div>
      </div>
    </div>
  );
}
