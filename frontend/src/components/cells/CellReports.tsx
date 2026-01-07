/**
 * 📊 Relatórios de Célula
 */

import { useState, useEffect } from 'react';
import { FileText, Download, Calendar, TrendingUp, Users } from 'lucide-react';

interface CellReport {
  celula_id: string;
  celula_nome: string;
  periodo: string;
  total_reunioes: number;
  media_presenca: number;
  novos_convertidos: number;
  visitantes: number;
  multiplicacoes: number;
}

export default function CellReports() {
  const [reports, setReports] = useState<CellReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly');

  useEffect(() => {
    loadReports();
  }, [period]);

  async function loadReports() {
    try {
      setLoading(true);
      const response = await fetch(`/api/relatorios-celula?period=${period}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setReports(data);
      }
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error);
    } finally {
      setLoading(false);
    }
  }

  async function downloadReport(celulaId: string) {
    try {
      const response = await fetch(`/api/relatorios-celula/${celulaId}/download?period=${period}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `relatorio-celula-${period}.pdf`;
        a.click();
      }
    } catch (error) {
      console.error('Erro ao baixar relatório:', error);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <FileText className="text-blue-400" size={36} />
            Relatórios de Células
          </h2>
          <p className="text-gray-400 mt-1">Análise de desempenho e crescimento</p>
        </div>
        <div className="flex gap-2 bg-gray-800 p-1 rounded-xl">
          <button
            onClick={() => setPeriod('monthly')}
            className={`px-4 py-2 rounded-lg transition-all ${
              period === 'monthly' ? 'bg-blue-600 text-white' : 'text-gray-400'
            }`}
          >
            Mensal
          </button>
          <button
            onClick={() => setPeriod('annual')}
            className={`px-4 py-2 rounded-lg transition-all ${
              period === 'annual' ? 'bg-blue-600 text-white' : 'text-gray-400'
            }`}
          >
            Anual
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {reports.map(report => (
          <div key={report.celula_id} className="bg-gray-900 border border-blue-500/30 rounded-2xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-white">{report.celula_nome}</h3>
                <p className="text-gray-400 text-sm">{report.periodo}</p>
              </div>
              <button
                onClick={() => downloadReport(report.celula_id)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
              >
                <Download size={16} />
                Baixar PDF
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <Calendar size={16} />
                  <span>Reuniões</span>
                </div>
                <p className="text-2xl font-bold text-white">{report.total_reunioes}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <Users size={16} />
                  <span>Presença</span>
                </div>
                <p className="text-2xl font-bold text-white">{report.media_presenca}%</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <TrendingUp size={16} />
                  <span>Novos</span>
                </div>
                <p className="text-2xl font-bold text-white">{report.novos_convertidos}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <Users size={16} />
                  <span>Visitantes</span>
                </div>
                <p className="text-2xl font-bold text-white">{report.visitantes}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <TrendingUp size={16} />
                  <span>Multiplicações</span>
                </div>
                <p className="text-2xl font-bold text-white">{report.multiplicacoes}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
