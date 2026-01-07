/**
 * 📅 Gestão de Eventos e Sermões
 */

import { useState, useEffect } from 'react';
import { Calendar, Video, BookOpen, Plus, Edit, Trash2 } from 'lucide-react';

interface Event {
  id: string;
  titulo: string;
  tipo: 'culto' | 'evento' | 'conferencia' | 'retiro';
  data: string;
  horario: string;
  local?: string;
  descricao?: string;
  pregador?: string;
  status: 'agendado' | 'realizado' | 'cancelado';
}

export default function EventsList() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'culto' | 'evento'>('all');

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    try {
      setLoading(true);
      const response = await fetch('/api/sermoes', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Erro ao carregar eventos:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredEvents = filter === 'all' 
    ? events 
    : events.filter(e => e.tipo === filter);

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Calendar className="text-orange-400" size={36} />
            Eventos e Sermões
          </h2>
          <p className="text-gray-400 mt-1">{events.length} eventos cadastrados</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-medium transition-colors">
          <Plus size={20} />
          Novo Evento
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'culto', 'evento'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-4 py-2 rounded-lg transition-all ${
              filter === f ? 'bg-orange-600 text-white' : 'bg-gray-800 text-gray-400'
            }`}
          >
            {f === 'all' ? 'Todos' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredEvents.map(event => (
          <div key={event.id} className="bg-gray-900 border border-orange-500/30 rounded-2xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3">
                <div className="p-3 bg-orange-500/20 rounded-xl">
                  {event.tipo === 'culto' ? (
                    <BookOpen className="text-orange-400" size={24} />
                  ) : (
                    <Video className="text-orange-400" size={24} />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{event.titulo}</h3>
                  <span className="inline-block mt-1 px-2 py-1 bg-orange-500/20 text-orange-300 text-xs rounded-full">
                    {event.tipo}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 text-gray-400 hover:text-white transition-colors">
                  <Edit size={18} />
                </button>
                <button className="p-2 text-gray-400 hover:text-red-400 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <Calendar size={14} />
                <span>{event.data} às {event.horario}</span>
              </div>
              {event.pregador && (
                <p className="text-white">Pregador: {event.pregador}</p>
              )}
              {event.descricao && (
                <p className="line-clamp-2">{event.descricao}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
