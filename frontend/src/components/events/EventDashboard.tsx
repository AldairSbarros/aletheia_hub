/**
 * EventDashboard Component
 * Dashboard de eventos com estatísticas e gráficos
 */

import React, { useState, useEffect } from 'react';
import { Calendar, Users, TrendingUp, Award, RefreshCw, Download } from 'lucide-react';
import { eventsService, EventStats } from '../../services/events.service';

export const EventDashboard: React.FC = () => {
  const [stats, setStats] = useState<EventStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'30' | '90' | '365' | 'all'>('30');

  useEffect(() => {
    loadStats();
  }, [period]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const endDate = new Date();
      let startDate = new Date();
      
      if (period === '30') startDate.setDate(startDate.getDate() - 30);
      else if (period === '90') startDate.setDate(startDate.getDate() - 90);
      else if (period === '365') startDate.setDate(startDate.getDate() - 365);
      else startDate = new Date('2000-01-01'); // all time

      const data = await eventsService.getStats(
        period !== 'all' ? startDate.toISOString().split('T')[0] : undefined,
        endDate.toISOString().split('T')[0]
      );
      setStats(data);
    } catch (error: any) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    if (!stats) return;
    
    const csv = [
      ['Métrica', 'Valor'],
      ['Total de Eventos', stats.total_events],
      ['Eventos Futuros', stats.upcoming_events],
      ['Eventos Passados', stats.past_events],
      ['Total de Participantes', stats.total_attendees],
      ['Média de Participantes', stats.average_attendance.toFixed(2)],
      ['', ''],
      ['Eventos por Tipo', ''],
      ...Object.entries(stats.by_type).map(([type, count]) => [eventsService.translateEventType(type), count]),
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio_eventos_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <p className="text-gray-600">Carregando estatísticas...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow">
        <p className="text-gray-500">Nenhuma estatística disponível.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between rounded-lg bg-white p-6 shadow">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard de Eventos</h2>
          <p className="text-sm text-gray-600">
            Estatísticas dos últimos{' '}
            {period === '30' ? '30 dias' : period === '90' ? '90 dias' : period === '365' ? '1 ano' : 'todo o período'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadStats}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Atualizar
          </button>
          <button
            onClick={exportReport}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            Exportar
          </button>
        </div>
      </div>

      {/* Seletor de Período */}
      <div className="flex gap-2 rounded-lg bg-white p-4 shadow">
        {[
          { value: '30', label: '30 Dias' },
          { value: '90', label: '90 Dias' },
          { value: '365', label: '1 Ano' },
          { value: 'all', label: 'Tudo' },
        ].map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value as any)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              period === p.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total de Eventos</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total_events}</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
              <Calendar className="h-7 w-7 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Eventos Futuros</p>
              <p className="text-3xl font-bold text-green-600">{stats.upcoming_events}</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
              <TrendingUp className="h-7 w-7 text-green-600" />
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total de Participantes</p>
              <p className="text-3xl font-bold text-purple-600">{stats.total_attendees}</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100">
              <Users className="h-7 w-7 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Média por Evento</p>
              <p className="text-3xl font-bold text-orange-600">{stats.average_attendance.toFixed(1)}</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
              <Award className="h-7 w-7 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico: Eventos por Tipo */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h3 className="mb-4 text-lg font-bold text-gray-900">Eventos por Tipo</h3>
        <div className="space-y-3">
          {Object.entries(stats.by_type).map(([type, count]) => (
            <div key={type}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="text-2xl">{eventsService.getEventTypeIcon(type)}</span>
                  <strong>{eventsService.translateEventType(type)}</strong>
                </span>
                <span className="font-semibold">{count}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                  style={{
                    width: `${stats.total_events > 0 ? (count / stats.total_events) * 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Gráfico: Eventos por Mês */}
      {stats.by_month.length > 0 && (
        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-lg font-bold text-gray-900">Eventos por Mês</h3>
          <div className="space-y-3">
            {stats.by_month.map((item) => (
              <div key={item.month}>
                <div className="mb-1 flex justify-between text-sm">
                  <strong>{item.month}</strong>
                  <span className="font-semibold">{item.count}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-blue-500"
                    style={{
                      width: `${Math.max(...stats.by_month.map(m => m.count)) > 0 ? (item.count / Math.max(...stats.by_month.map(m => m.count))) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Eventos */}
      {stats.top_events.length > 0 && (
        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-lg font-bold text-gray-900">Eventos com Mais Participantes</h3>
          <div className="space-y-3">
            {stats.top_events.map((item, index) => (
              <div
                key={item.event.id}
                className="flex items-center gap-4 rounded-lg border border-gray-200 p-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 text-lg font-bold text-white">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{item.event.title}</h4>
                  <p className="text-sm text-gray-600">
                    {eventsService.formatDate(item.event.start_date)} •{' '}
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${eventsService.getEventTypeColor(item.event.event_type)}`}>
                      {eventsService.translateEventType(item.event.event_type)}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-purple-600">{item.attendees}</p>
                  <p className="text-xs text-gray-500">participantes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insights */}
      <div className="rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 p-6">
        <h3 className="mb-3 text-lg font-bold text-gray-900">📊 Insights</h3>
        <ul className="space-y-2 text-sm text-gray-800">
          <li>
            ✓ Você tem <strong>{stats.upcoming_events} eventos futuros</strong> programados
          </li>
          <li>
            ✓ Média de <strong>{stats.average_attendance.toFixed(1)} participantes</strong> por evento
          </li>
          <li>
            ✓ Tipo de evento mais comum:{' '}
            <strong>
              {eventsService.translateEventType(
                Object.entries(stats.by_type).sort((a, b) => b[1] - a[1])[0]?.[0] || 'culto'
              )}
            </strong>
          </li>
          {stats.total_attendees > 0 && (
            <li>
              ✓ Total de <strong>{stats.total_attendees} participantes</strong> em todos os eventos
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};
