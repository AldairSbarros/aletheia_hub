import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';
import NeonButton from '../components/ui/NeonButton';
import { Building2, MapPin, Users, Phone, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';

interface CongregationFormData {
  nome: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  telefone: string;
  email: string;
  pastor_responsavel_id: string;
  congregacao_mae_id: string;
  tipo: string;
  data_fundacao: string;
  membros_count: number;
  status: string;
  observacoes: string;
}

const CongregationForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState<CongregationFormData>({
    nome: '',
    endereco: '',
    cidade: '',
    estado: '',
    cep: '',
    telefone: '',
    email: '',
    pastor_responsavel_id: '',
    congregacao_mae_id: '',
    tipo: 'congregacao',
    data_fundacao: '',
    membros_count: 0,
    status: 'ativa',
    observacoes: ''
  });

  const [pastores, setPastores] = useState<any[]>([]);
  const [congregacoes, setCongregacoes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPastores();
    loadCongregacoes();
    if (isEditing) {
      loadCongregation();
    }
  }, [id]);

  const loadPastores = async () => {
    try {
      const churchId = localStorage.getItem('church_id');
      const response = await fetch(`http://localhost:3001/api/members?church_id=${churchId}`);
      if (response.ok) {
        const data = await response.json();
        setPastores(data.filter((m: any) => ['Pastor', 'Líder'].includes(m.cargo)));
      }
    } catch (error) {
      console.error('Erro ao carregar pastores:', error);
    }
  };

  const loadCongregacoes = async () => {
    try {
      const churchId = localStorage.getItem('church_id');
      const response = await fetch(`http://localhost:3001/api/congregacoes?church_id=${churchId}`);
      if (response.ok) {
        const data = await response.json();
        setCongregacoes(data.filter((c: any) => c.id !== id));
      }
    } catch (error) {
      console.error('Erro ao carregar congregações:', error);
    }
  };

  const loadCongregation = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/congregacoes/${id}`);
      if (response.ok) {
        const data = await response.json();
        setFormData({
          nome: data.nome || '',
          endereco: data.endereco || '',
          cidade: data.cidade || '',
          estado: data.estado || '',
          cep: data.cep || '',
          telefone: data.telefone || '',
          email: data.email || '',
          pastor_responsavel_id: data.pastor_responsavel_id || '',
          congregacao_mae_id: data.congregacao_mae_id || '',
          tipo: data.tipo || 'congregacao',
          data_fundacao: data.data_fundacao || '',
          membros_count: data.membros_count || 0,
          status: data.status || 'ativa',
          observacoes: data.observacoes || ''
        });
      }
    } catch (error) {
      console.error('Erro ao carregar congregação:', error);
      toast.error('Erro ao carregar congregação');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.nome.trim() || !formData.cidade || !formData.estado) {
      toast.error('Preencha todos os campos obrigatórios');
      setLoading(false);
      return;
    }

    try {
      const churchId = localStorage.getItem('church_id');
      const url = isEditing
        ? `http://localhost:3001/api/congregacoes/${id}`
        : 'http://localhost:3001/api/congregacoes';

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, church_id: churchId })
      });

      if (response.ok) {
        toast.success(`Congregação ${isEditing ? 'atualizada' : 'criada'} com sucesso!`);
        navigate('/hub/congregations');
      } else {
        toast.error('Erro ao salvar congregação');
      }
    } catch (error) {
      console.error('Erro ao salvar congregação:', error);
      toast.error('Erro ao salvar congregação');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const estados = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
    'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">
            {isEditing ? 'Editar Congregação' : 'Nova Congregação'}
          </h1>
          <p className="text-gray-300">Preencha as informações da congregação</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <GlassCard className="border-blue-500/30">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-blue-400" />
              Informações Básicas
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-white mb-2">Nome da Congregação *</label>
                <input
                  type="text"
                  name="nome"
                  value={formData.nome}
                  onChange={handleInputChange}
                  maxLength={200}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-white mb-2">Tipo *</label>
                  <select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    required
                  >
                    <option value="sede">Sede</option>
                    <option value="congregacao">Congregação</option>
                    <option value="ponto_pregacao">Ponto de Pregação</option>
                    <option value="missao">Missão</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white mb-2">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="ativa">Ativa</option>
                    <option value="inativa">Inativa</option>
                    <option value="em_formacao">Em Formação</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white mb-2">Data de Fundação</label>
                  <input
                    type="date"
                    name="data_fundacao"
                    value={formData.data_fundacao}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="border-green-500/30">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <MapPin className="w-6 h-6 text-green-400" />
              Endereço
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-white mb-2">Endereço Completo</label>
                <input
                  type="text"
                  name="endereco"
                  value={formData.endereco}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-white mb-2">Cidade *</label>
                  <input
                    type="text"
                    name="cidade"
                    value={formData.cidade}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white mb-2">Estado *</label>
                  <select
                    name="estado"
                    value={formData.estado}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
                    required
                  >
                    <option value="">Selecione</option>
                    {estados.map((uf) => (
                      <option key={uf} value={uf}>{uf}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white mb-2">CEP</label>
                  <input
                    type="text"
                    name="cep"
                    value={formData.cep}
                    onChange={handleInputChange}
                    maxLength={9}
                    placeholder="00000-000"
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="border-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Phone className="w-6 h-6 text-purple-400" />
              Contato e Responsável
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white mb-2">Telefone</label>
                  <input
                    type="tel"
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-white mb-2">E-mail</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white mb-2">Pastor Responsável</label>
                  <select
                    name="pastor_responsavel_id"
                    value={formData.pastor_responsavel_id}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="">Selecione</option>
                    {pastores.map((pastor) => (
                      <option key={pastor.id} value={pastor.id}>
                        {pastor.full_name} ({pastor.cargo})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white mb-2">Congregação Mãe</label>
                  <select
                    name="congregacao_mae_id"
                    value={formData.congregacao_mae_id}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="">Nenhuma (Sede)</option>
                    {congregacoes.map((cong) => (
                      <option key={cong.id} value={cong.id}>
                        {cong.nome}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="border-orange-500/30">
            <h2 className="text-2xl font-bold text-white mb-6">Informações Adicionais</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-white mb-2">Número de Membros</label>
                <input
                  type="number"
                  name="membros_count"
                  value={formData.membros_count}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-white mb-2">Observações</label>
                <textarea
                  name="observacoes"
                  value={formData.observacoes}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </GlassCard>

          <div className="flex gap-4">
            <NeonButton type="submit" disabled={loading} className="flex-1">
              {loading ? 'Salvando...' : isEditing ? 'Atualizar Congregação' : 'Criar Congregação'}
            </NeonButton>
            <button
              type="button"
              onClick={() => navigate('/hub/congregations')}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-all"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CongregationForm;
