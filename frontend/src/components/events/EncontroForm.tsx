/**
 * 🏕️ Formulário de Encontro/Retiro
 */

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GlassCard } from '../ui/GlassCard';
import { NeonButton } from '../ui/NeonButton';
import { Calendar, MapPin, DollarSign, Users, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

const encontroSchema = z.object({
  nome: z.string().min(3, 'Nome obrigatório'),
  data: z.string(),
  dataFim: z.string().optional(),
  congregacaoId: z.number().min(1, 'Selecione uma congregação'),
  local: z.string().optional(),
  descricao: z.string().optional(),
  valor: z.number().optional(),
});

type EncontroFormData = z.infer<typeof encontroSchema>;

interface Props {
  encontro?: any;
  congregacaoId?: number;
  onSuccess?: (encontro: any) => void;
  onClose?: () => void;
}

export default function EncontroForm({ encontro, congregacaoId, onSuccess, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [congregacoes, setCongregacoes] = useState<any[]>([]);
  
  const { register, handleSubmit, formState: { errors } } = useForm<EncontroFormData>({
    resolver: zodResolver(encontroSchema),
    defaultValues: encontro || { congregacaoId: congregacaoId || 0 },
  });

  useEffect(() => {
    fetch('/api/congregacao', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      .then(r => r.json()).then(setCongregacoes).catch(console.error);
  }, []);

  const onSubmit = async (data: EncontroFormData) => {
    try {
      setLoading(true);
      const url = encontro ? `/api/encontro/${encontro.id}` : '/api/encontro';
      const response = await fetch(url, {
        method: encontro ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Erro ao salvar encontro');
      
      const saved = await response.json();
      toast.success(encontro ? 'Encontro atualizado!' : 'Encontro criado!');
      onSuccess?.(saved);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Calendar className="text-purple-400" size={32} />
          {encontro ? 'Editar Encontro' : 'Novo Encontro'}
        </h2>
        {onClose && <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={24} /></button>}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Encontro *</label>
            <input {...register('nome')} className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500" placeholder="Encontro com Deus" />
            {errors.nome && <p className="text-red-400 text-sm mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Congregação *</label>
            <select {...register('congregacaoId', { valueAsNumber: true })} disabled={!!congregacaoId} className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 disabled:opacity-50">
              <option value={0}>Selecione...</option>
              {congregacoes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
            {errors.congregacaoId && <p className="text-red-400 text-sm mt-1">{errors.congregacaoId.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2"><DollarSign className="inline mr-2" size={16} />Valor (R$)</label>
            <input {...register('valor', { valueAsNumber: true })} type="number" step="0.01" className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500" placeholder="0.00" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Data Início *</label>
            <input {...register('data')} type="date" className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Data Fim</label>
            <input {...register('dataFim')} type="date" className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2"><MapPin className="inline mr-2" size={16} />Local</label>
            <input {...register('local')} className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500" placeholder="Chácara, Hotel..." />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
            <textarea {...register('descricao')} rows={4} className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 resize-none" />
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-6 border-t border-gray-700">
          {onClose && <button type="button" onClick={onClose} className="px-6 py-3 bg-gray-700/50 hover:bg-gray-600/50 text-white rounded-xl transition-colors border border-gray-600">Cancelar</button>}
          <NeonButton type="submit" loading={loading}>{encontro ? 'Atualizar' : 'Criar'}</NeonButton>
        </div>
      </form>
    </GlassCard>
  );
}
