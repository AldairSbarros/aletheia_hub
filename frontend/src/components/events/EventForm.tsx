/**
 * EventForm Component
 * Formulário avançado para criação e edição de eventos
 */

import React, { useState, useEffect } from 'react';
import { Save, X, Calendar, MapPin, Users, Type, FileText } from 'lucide-react';
import { eventsService, Event } from '../../services/events.service';

interface EventFormProps {
  event?: Event;
  onSuccess?: (event: Event) => void;
  onCancel?: () => void;
}

export const EventForm: React.FC<EventFormProps> = ({ event, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Event>({
    title: '',
    description: '',
    event_type: 'culto',
    start_date: '',
    end_date: '',
    location: '',
    capacity: undefined,
    is_active: true,
  });

  useEffect(() => {
    if (event) {
      setFormData(event);
    }
  }, [event]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validações
    if (!formData.title || !formData.start_date || !formData.end_date) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      alert('A data de início deve ser anterior à data de término');
      return;
    }

    try {
      setLoading(true);
      let savedEvent;
      
      if (event?.id) {
        savedEvent = await eventsService.updateEvent(event.id, formData);
      } else {
        savedEvent = await eventsService.createEvent(formData);
      }
      
      alert(`Evento ${event?.id ? 'atualizado' : 'criado'} com sucesso!`);
      onSuccess?.(savedEvent);
    } catch (error: any) {
      alert(`Erro: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-lg bg-white p-6 shadow">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900">
          {event?.id ? 'Editar Evento' : 'Novo Evento'}
        </h3>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Título */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Type className="h-4 w-4" />
            Título do Evento <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Ex: Culto de Celebração"
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          />
        </div>

        {/* Tipo de Evento */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Tipo de Evento <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.event_type}
            onChange={(e) => setFormData({ ...formData, event_type: e.target.value as any })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          >
            <option value="culto">⛪ Culto</option>
            <option value="reuniao">📋 Reunião</option>
            <option value="celula">🏠 Célula</option>
            <option value="conferencia">🎤 Conferência</option>
            <option value="treinamento">📚 Treinamento</option>
            <option value="outro">📅 Outro</option>
          </select>
        </div>

        {/* Descrição */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <FileText className="h-4 w-4" />
            Descrição
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Descreva o evento..."
            rows={4}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
          />
        </div>

        {/* Data e Hora de Início */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Calendar className="h-4 w-4" />
            Data e Hora de Início <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            value={formData.start_date}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          />
        </div>

        {/* Data e Hora de Término */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Calendar className="h-4 w-4" />
            Data e Hora de Término <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            value={formData.end_date}
            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          />
        </div>

        {/* Local */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <MapPin className="h-4 w-4" />
            Local <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="Ex: Auditório Principal"
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          />
        </div>

        {/* Capacidade */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Users className="h-4 w-4" />
            Capacidade <span className="text-gray-500">(opcional)</span>
          </label>
          <input
            type="number"
            value={formData.capacity || ''}
            onChange={(e) => setFormData({ ...formData, capacity: e.target.value ? parseInt(e.target.value) : undefined })}
            placeholder="Ex: 100"
            min="1"
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
          />
          <p className="mt-1 text-xs text-gray-500">
            Deixe em branco para capacidade ilimitada
          </p>
        </div>

        {/* Status Ativo */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_active"
            checked={formData.is_active}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="is_active" className="text-sm font-semibold text-gray-700">
            Evento ativo (visível para participantes)
          </label>
        </div>
      </div>

      {/* Ações */}
      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              {event?.id ? 'Atualizar Evento' : 'Criar Evento'}
            </>
          )}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
        )}
      </div>

      {/* Dica */}
      <div className="mt-4 rounded-lg bg-blue-50 p-4">
        <h4 className="mb-2 font-semibold text-blue-900">💡 Dica</h4>
        <p className="text-sm text-blue-800">
          Após criar o evento, você poderá gerar um QR Code para check-in automático e visualizar
          relatórios de presença em tempo real.
        </p>
      </div>
    </form>
  );
};