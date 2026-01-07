/**
 * 📅 Lista de Reuniões de Célula
 * 
 * Visualizar e gerenciar reuniões de uma célula
 */

import { useState, useEffect } from 'react';
import { Calendar, Users, Plus, Edit, Check, X, ClipboardList } from 'lucide-react';
import { Meeting, getMeetings, createMeeting, updateMeeting } from '../../services/cellService';

interface MeetingsListProps {
  celulaId: string;
  celulaNome: string;
  onAttendance?: (meetingId: string) => void;
}

export default function MeetingsList({ celulaId, celulaNome, onAttendance }: MeetingsListProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);

  useEffect(() => {
    loadMeetings();
  }, [celulaId]);

  async function loadMeetings() {
    try {
      setLoading(true);
      const data = await getMeetings(celulaId);
      setMeetings(data);
    } catch (error) {
      console.error('Erro ao carregar reuniões:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleNewMeeting() {
    setEditingMeeting(null);
    setShowForm(true);
  }

  function handleEdit(meeting: Meeting) {
    setEditingMeeting(meeting);
    setShowForm(true);
  }

  async function handleSave(meeting: Partial<Meeting>) {
    try {
      if (editingMeeting) {
        await updateMeeting(editingMeeting.id, meeting);
      } else {
        await createMeeting({ ...meeting, celula_id: celulaId });
      }
      await loadMeetings();
      setShowForm(false);
    } catch (error: any) {
      alert(error.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-400" />
            Reuniões - {celulaNome}
          </h3>
          <p className="text-gray-400 text-sm">{meetings.length} reuniões registradas</p>
        </div>
        <button
          onClick={handleNewMeeting}
          className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 font-semibold transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nova Reunião
        </button>
      </div>

      {/* Lista de Reuniões */}
      {meetings.length === 0 ? (
        <div className="text-center p-12 bg-gray-800/30 rounded-lg border border-gray-700">
          <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">Nenhuma reunião registrada ainda</p>
          <button
            onClick={handleNewMeeting}
            className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold transition-colors"
          >
            Agendar Primeira Reunião
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {meetings.map(meeting => (
            <div
              key={meeting.id}
              className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:border-purple-500/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="w-5 h-5 text-purple-400" />
                    <h4 className="text-lg font-semibold text-white">
                      {new Date(meeting.data_reuniao).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </h4>
                    <span className="text-gray-400">{meeting.horario}</span>
                  </div>

                  <p className="text-gray-300 mb-3">
                    <strong>Tema:</strong> {meeting.tema}
                  </p>

                  {/* Estatísticas */}
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-400" />
                      <span className="text-gray-300">
                        {meeting.total_presentes} presentes
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <X className="w-4 h-4 text-red-400" />
                      <span className="text-gray-300">
                        {meeting.total_ausentes} ausentes
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-400" />
                      <span className="text-gray-300">
                        {meeting.total_visitantes} visitantes
                      </span>
                    </div>
                  </div>

                  {meeting.observacoes && (
                    <p className="mt-2 text-sm text-gray-400 italic">
                      {meeting.observacoes}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {onAttendance && (
                    <button
                      onClick={() => onAttendance(meeting.id)}
                      className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                      title="Gerenciar presença"
                    >
                      <ClipboardList className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleEdit(meeting)}
                    className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                    title="Editar reunião"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Formulário */}
      {showForm && (
        <MeetingForm
          meeting={editingMeeting}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

// ========== Formulário de Reunião ==========

interface MeetingFormProps {
  meeting?: Meeting | null;
  onSave: (meeting: Partial<Meeting>) => Promise<void>;
  onClose: () => void;
}

function MeetingForm({ meeting, onSave, onClose }: MeetingFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    data_reuniao: meeting?.data_reuniao?.split('T')[0] || new Date().toISOString().split('T')[0],
    horario: meeting?.horario || '19:30',
    tema: meeting?.tema || '',
    total_presentes: meeting?.total_presentes || 0,
    total_ausentes: meeting?.total_ausentes || 0,
    total_visitantes: meeting?.total_visitantes || 0,
    observacoes: meeting?.observacoes || ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['total_presentes', 'total_ausentes', 'total_visitantes'].includes(name)
        ? parseInt(value) || 0
        : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await onSave(formData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#1a1f2e] rounded-lg max-w-2xl w-full">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-t-lg flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">
            {meeting ? 'Editar Reunião' : 'Nova Reunião'}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Data *</label>
              <input
                type="date"
                name="data_reuniao"
                value={formData.data_reuniao}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-[#0d1117] border border-gray-600 rounded-lg text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Horário *</label>
              <input
                type="time"
                name="horario"
                value={formData.horario}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-[#0d1117] border border-gray-600 rounded-lg text-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Tema *</label>
            <input
              type="text"
              name="tema"
              value={formData.tema}
              onChange={handleChange}
              placeholder="Ex: O Amor de Deus"
              className="w-full px-4 py-2 bg-[#0d1117] border border-gray-600 rounded-lg text-white"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Presentes</label>
              <input
                type="number"
                name="total_presentes"
                value={formData.total_presentes}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 bg-[#0d1117] border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Ausentes</label>
              <input
                type="number"
                name="total_ausentes"
                value={formData.total_ausentes}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 bg-[#0d1117] border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Visitantes</label>
              <input
                type="number"
                name="total_visitantes"
                value={formData.total_visitantes}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 bg-[#0d1117] border border-gray-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Observações</label>
            <textarea
              name="observacoes"
              value={formData.observacoes}
              onChange={handleChange}
              rows={3}
              placeholder="Anotações sobre a reunião..."
              className="w-full px-4 py-2 bg-[#0d1117] border border-gray-600 rounded-lg text-white resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
