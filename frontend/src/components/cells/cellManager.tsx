import { useEffect, useState } from "react";
import { Cell, CellStats } from "../../types/cell";
import { getCells, getCellStats } from "../../services/cellService";
import { Users, TrendingUp, UserPlus, Award } from "lucide-react";

export default function CellManager() {
  const [cells, setCells] = useState<Cell[]>([]);
  const [stats, setStats] = useState<CellStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [cellsData, statsData] = await Promise.all([
        getCells(),
        getCellStats()
      ]);
      setCells(cellsData);
      setStats(statsData);
    } catch (error) {
      console.error("Erro ao carregar células:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando células...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          🧑‍🤝‍🧑 Células – Modelo Barnabé
        </h2>
        <p className="text-gray-400">
          Discipulado relacional, multiplicação saudável
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Células Ativas</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.activeCells}</p>
              </div>
              <Users className="text-purple-400" size={32} />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 border border-blue-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total de Discípulos</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.totalMembers}</p>
              </div>
              <TrendingUp className="text-blue-400" size={32} />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-900/50 to-green-800/30 border border-green-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Novos Convertidos</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.newConverts}</p>
              </div>
              <UserPlus className="text-green-400" size={32} />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-900/50 to-orange-800/30 border border-orange-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Líderes Formados</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.leaders}</p>
              </div>
              <Award className="text-orange-400" size={32} />
            </div>
          </div>
        </div>
      )}

      {/* Cells List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cells.map(cell => (
          <div 
            key={cell.id} 
            className="bg-gradient-to-br from-gray-900/90 to-gray-800/50 border border-gray-700/50 rounded-xl p-6 hover:border-purple-500/50 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-white">{cell.name}</h3>
                <p className="text-gray-400 text-sm mt-1">{cell.church}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                cell.status === "ativa" 
                  ? "bg-green-500/20 text-green-400" 
                  : "bg-gray-500/20 text-gray-400"
              }`}>
                {cell.status}
              </span>
            </div>

            <div className="space-y-2 mb-4 text-sm">
              <p className="text-gray-400">
                <strong className="text-purple-400">Líder:</strong> {cell.leader}
              </p>
              <p className="text-gray-400">
                <strong className="text-purple-400">Supervisor:</strong> {cell.supervisor}
              </p>
              <p className="text-gray-400">
                <strong className="text-purple-400">Reunião:</strong> {cell.meetingDay}
              </p>
              {cell.location && (
                <p className="text-gray-400">
                  <strong className="text-purple-400">Local:</strong> {cell.location}
                </p>
              )}
            </div>

            {/* Disciples */}
            <div className="border-t border-gray-700/50 pt-4">
              <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                <Users size={16} className="text-purple-400" />
                Discípulos ({cell.disciples.length})
              </h4>
              <ul className="space-y-2">
                {cell.disciples.map(d => (
                  <li key={d.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">{d.name}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getLevelColor(d.level)}`}>
                      {getLevelLabel(d.level)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {cells.length === 0 && (
        <div className="text-center py-12">
          <Users className="mx-auto text-gray-600 mb-4" size={64} />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">
            Nenhuma célula cadastrada
          </h3>
          <p className="text-gray-500">
            Comece implantando o Modelo Barnabé na sua igreja
          </p>
        </div>
      )}
    </div>
  );
}

// Helper functions
function getLevelColor(level: string): string {
  const colors: Record<string, string> = {
    convidado: "bg-gray-500/20 text-gray-400",
    novo_convertido: "bg-green-500/20 text-green-400",
    discipulo: "bg-blue-500/20 text-blue-400",
    lider_celula: "bg-purple-500/20 text-purple-400",
    lider_geracao: "bg-orange-500/20 text-orange-400",
    pastor: "bg-red-500/20 text-red-400"
  };
  return colors[level] || colors.convidado;
}

function getLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    convidado: "Convidado",
    novo_convertido: "Novo Convertido",
    discipulo: "Discípulo",
    lider_celula: "Líder de Célula",
    lider_geracao: "Líder de Geração",
    pastor: "Pastor/a"
  };
  return labels[level] || level;
}
