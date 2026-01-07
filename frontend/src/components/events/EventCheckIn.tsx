/**
 * EventCheckIn Component
 * Check-in de participantes com QR code scanner
 */

import React, { useState, useRef } from 'react';
import { QrCode, UserPlus, Check, X, Camera, Search } from 'lucide-react';
import { eventsService, Event, EventAttendance } from '../../services/events.service';

interface EventCheckInProps {
  event: Event;
  onCheckInSuccess?: (attendance: EventAttendance) => void;
}

export const EventCheckIn: React.FC<EventCheckInProps> = ({ event, onCheckInSuccess }) => {
  const [mode, setMode] = useState<'manual' | 'qr'>('manual');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  // Form data
  const [formData, setFormData] = useState({
    user_name: '',
    user_email: '',
    user_phone: '',
    notes: '',
  });

  // QR Scanner
  const [qrCode, setQrCode] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleManualCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.user_name) {
      setError('Nome é obrigatório');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const attendance = await eventsService.checkIn(event.id!, {
        ...formData,
        check_in_method: 'manual',
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFormData({ user_name: '', user_email: '', user_phone: '', notes: '' });
      }, 2000);
      onCheckInSuccess?.(attendance);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Erro ao fazer check-in');
    } finally {
      setLoading(false);
    }
  };

  const handleQRCheckIn = async () => {
    if (!qrCode) {
      setError('Escaneie ou digite o código QR');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const attendance = await eventsService.checkInByQR(qrCode, {
        user_name: formData.user_name || 'Participante',
        check_in_method: 'qr_code',
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setQrCode('');
        setFormData({ user_name: '', user_email: '', user_phone: '', notes: '' });
      }, 2000);
      onCheckInSuccess?.(attendance);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Erro ao fazer check-in via QR');
    } finally {
      setLoading(false);
    }
  };

  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simula leitura de QR code (em produção, use uma lib como jsQR)
    const reader = new FileReader();
    reader.onload = (event) => {
      const imgData = event.target?.result as string;
      // Aqui você usaria uma biblioteca de QR code para extrair o código
      // Por ora, vamos simular
      setQrCode(`QR_${Date.now()}`);
      alert('QR Code detectado! Preencha os dados e confirme o check-in.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900">Check-in - {event.title}</h3>
        <p className="text-sm text-gray-600">{eventsService.formatDateTime(event.start_date)}</p>
      </div>

      {/* Seletor de Modo */}
      <div className="mb-6 flex gap-3">
        <button
          onClick={() => setMode('manual')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 font-semibold transition-colors ${
            mode === 'manual'
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-gray-300 bg-white text-gray-700 hover:border-blue-300'
          }`}
        >
          <UserPlus className="h-5 w-5" />
          Check-in Manual
        </button>
        <button
          onClick={() => setMode('qr')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 font-semibold transition-colors ${
            mode === 'qr'
              ? 'border-purple-600 bg-purple-50 text-purple-900'
              : 'border-gray-300 bg-white text-gray-700 hover:border-purple-300'
          }`}
        >
          <QrCode className="h-5 w-5" />
          QR Code
        </button>
      </div>

      {/* Mensagens */}
      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-green-800">
          <Check className="h-5 w-5" />
          <span className="font-semibold">Check-in realizado com sucesso!</span>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-800">
          <X className="h-5 w-5" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Check-in Manual */}
      {mode === 'manual' && (
        <form onSubmit={handleManualCheckIn} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Nome Completo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.user_name}
              onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
              placeholder="Nome do participante"
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email <span className="text-gray-500">(opcional)</span>
            </label>
            <input
              type="email"
              value={formData.user_email}
              onChange={(e) => setFormData({ ...formData, user_email: e.target.value })}
              placeholder="email@exemplo.com"
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Telefone <span className="text-gray-500">(opcional)</span>
            </label>
            <input
              type="tel"
              value={formData.user_phone}
              onChange={(e) => setFormData({ ...formData, user_phone: e.target.value })}
              placeholder="(11) 98765-4321"
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Observações <span className="text-gray-500">(opcional)</span>
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Informações adicionais..."
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !formData.user_name}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Processando...
              </>
            ) : (
              <>
                <Check className="h-5 w-5" />
                Confirmar Check-in
              </>
            )}
          </button>
        </form>
      )}

      {/* Check-in via QR Code */}
      {mode === 'qr' && (
        <div className="space-y-4">
          {/* Upload de QR Code */}
          <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
            <Camera className="mx-auto mb-4 h-16 w-16 text-gray-400" />
            <p className="mb-4 text-sm text-gray-600">
              Escaneie o QR Code do evento ou carregue uma imagem
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleQRUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-purple-600 px-6 py-2 font-semibold text-purple-600 hover:bg-purple-50"
            >
              Carregar Imagem QR
            </button>
          </div>

          {/* Input Manual de QR Code */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Ou digite o código QR manualmente
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                placeholder="Digite o código..."
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4"
              />
            </div>
          </div>

          {/* Nome opcional para QR */}
          {qrCode && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Nome do Participante <span className="text-gray-500">(opcional)</span>
              </label>
              <input
                type="text"
                value={formData.user_name}
                onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
                placeholder="Nome (será salvo como 'Participante' se vazio)"
                className="w-full rounded-lg border border-gray-300 px-4 py-2"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleQRCheckIn}
            disabled={loading || !qrCode}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Processando...
              </>
            ) : (
              <>
                <QrCode className="h-5 w-5" />
                Confirmar via QR Code
              </>
            )}
          </button>

          {/* Dica */}
          <div className="rounded-lg bg-blue-50 p-4">
            <h4 className="mb-2 font-semibold text-blue-900">💡 Dica</h4>
            <p className="text-sm text-blue-800">
              Para gerar o QR Code deste evento, acesse o dashboard de eventos e clique em "Gerar QR Code".
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
