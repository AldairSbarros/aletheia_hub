/**
 * EventAttendanceList Component
 * Lista de presenças com filtros, busca e exportação
 */

import React, { useState, useEffect } from 'react';
import { Search, Download, Edit2, Trash2, RefreshCw, Check, Clock, User } from 'lucide-react';
import { eventsService, EventAttendance, Event } from '../../services/events.service';

interface EventAttendanceListProps {
  event: Event;
}

export const EventAttendanceList: React.FC<EventAttendanceListProps> = ({ event }) => {
  const [attendances, setAttendances] = useState<EventAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMethod, setFilterMethod] = useState<'all' | 'manual' | 'qr_code' | 'link'>('all');

  useEffect(() => {
    loadAttendances();
  }, [event.id]);

  const loadAttendances = async () => {
    try {
      setLoading(true);
      const data = await eventsService.getAttendance(event.id!);
      setAttendances(data);
    } catch (error: any) {
      console.error('Erro ao carregar presenças:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (attendanceId: number) => {
    if (!confirm('Deseja realmente remover este registro de presença?')) return;
    
    try {
      await eventsService.deleteAttendance(event.id!, attendanceId);
      alert('Presença removida com sucesso!');
      await loadAttendances();
    } catch (error: any) {
      alert(`Erro: ${error.response?.data?.detail || error.message}`);
    }
  };

  const exportToCSV = () => {
    const csv = [
      ['Nome', 'Email', 'Telefone', 'Método', 'Data/Hora', 'Observações'],
      ...filteredAttendances.map(a => [
        a.user_name,
        a.user_email || '',
        a.user_phone || '',
        translateMethod(a.check_in_method),
        eventsService.formatDateTime(a.check_in_time),
        a.notes || '',
      ]),
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `presencas_${event.title.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const translateMethod = (method: string): string => {
    const translations: Record<string, string> = {
      manual: 'Manual',
      qr_code: 'QR Code',
      link: 'Link',
    };
    return translations[method] || method;
  };

  const getMethodColor = (method: string): string => {
    const colors: Record<string, string> = {
      manual: 'bg-blue-100 text-blue-800',
      qr_code: 'bg-purple-100 text-purple-800',
      link: 'bg-green-100 text-green-800',
    };
    return colors[method] || 'bg-gray-100 text-gray-800';
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'manual':
        return <Edit2 className="h-4 w-4" />;
      case 'qr_code':
        return <Check className="h-4 w-4" />;
      case 'link':
        return <Clock className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const filteredAttendances = attendances.filter((a) => {
    const matchesSearch =
      a.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.user_phone?.includes(searchTerm);
    const matchesMethod = filterMethod === 'all' || a.check_in_method === filterMethod;
    return matchesSearch && matchesMethod;
  });

  if (loading) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <p className="text-gray-600">Carregando presenças...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cabeçalho */}
      <div className="rounded-lg bg-white p-4 shadow">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Lista de Presenças</h3>
            <p className="text-sm text-gray-600">
              {filteredAttendances.length} participante{filteredAttendances.length !== 1 ? 's' : ''} confirmado{filteredAttendances.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadAttendances}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
            >
              <RefreshCw className="h-4 w-4" />
              Atualizar
            </button>
            <button
              onClick={exportToCSV}
              disabled={filteredAttendances.length === 0}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Exportar CSV
            </button>
          </div>
        </div>

        {/* Busca */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome, email ou telefone..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4"
            />
          </div>
        </div>

        {/* Filtro por Método */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilterMethod('all')}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              filterMethod === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilterMethod('manual')}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              filterMethod === 'manual'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Manual
          </button>
          <button
            onClick={() => setFilterMethod('qr_code')}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              filterMethod === 'qr_code'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            QR Code
          </button>
          <button
            onClick={() => setFilterMethod('link')}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              filterMethod === 'link'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Link
          </button>
        </div>
      </div>

      {/* Lista */}
      {filteredAttendances.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <p className="text-gray-500">Nenhuma presença registrada ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAttendances.map((attendance) => (
            <div
              key={attendance.id}
              className="rounded-lg bg-white p-4 shadow transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                {/* Info do Participante */}
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <h4 className="font-bold text-gray-900">{attendance.user_name}</h4>
                    <span
                      className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${getMethodColor(
                        attendance.check_in_method
                      )}`}
                    >
                      {getMethodIcon(attendance.check_in_method)}
                      {translateMethod(attendance.check_in_method)}
                    </span>
                  </div>
                  
                  <div className="space-y-1 text-sm text-gray-600">
                    {attendance.user_email && (
                      <p>📧 {attendance.user_email}</p>
                    )}
                    {attendance.user_phone && (
                      <p>📱 {attendance.user_phone}</p>
                    )}
                    <p className="text-xs text-gray-500">
                      Check-in: {eventsService.formatDateTime(attendance.check_in_time)}
                    </p>
                    {attendance.notes && (
                      <p className="mt-2 rounded bg-gray-50 p-2 text-xs">
                        <strong>Obs:</strong> {attendance.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Ações */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleDelete(attendance.id!)}
                    className="flex items-center gap-1 rounded-lg border border-red-600 px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remover
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Estatísticas Rápidas */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-blue-50 p-4">
          <p className="text-sm text-blue-800">Check-in Manual</p>
          <p className="text-2xl font-bold text-blue-900">
            {attendances.filter((a) => a.check_in_method === 'manual').length}
          </p>
        </div>
        <div className="rounded-lg bg-purple-50 p-4">
          <p className="text-sm text-purple-800">Via QR Code</p>
          <p className="text-2xl font-bold text-purple-900">
            {attendances.filter((a) => a.check_in_method === 'qr_code').length}
          </p>
        </div>
        <div className="rounded-lg bg-green-50 p-4">
          <p className="text-sm text-green-800">Via Link</p>
          <p className="text-2xl font-bold text-green-900">
            {attendances.filter((a) => a.check_in_method === 'link').length}
          </p>
        </div>
      </div>
    </div>
  );
};
