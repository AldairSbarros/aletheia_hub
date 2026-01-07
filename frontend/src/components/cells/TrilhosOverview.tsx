/**
 * 🎯 Visão Geral dos 5 Trilhos do Modelo Barnabé
 * 
 * Sistema de discipulado progressivo em 5 níveis
 */

import { useState } from 'react';
import { 
  Sprout, 
  BookOpen, 
  Users, 
  UserCog, 
  Church,
  ChevronRight,
  CheckCircle2,
  Clock,
  Award,
  TrendingUp
} from 'lucide-react';

interface Trilho {
  id: string;
  nivel: string;
  nome: string;
  icon: any;
  color: string;
  bgColor: string;
  borderColor: string;
  descricao: string;
  duracao: string;
  modulos: number;
  requisitos: string[];
  objetivos: string[];
}

const TRILHOS: Trilho[] = [
  {
    id: '1',
    nivel: 'novo_convertido',
    nome: 'Fundamentos da Fé',
    icon: Sprout,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30',
    descricao: 'Primeiros passos na vida cristã. Base sólida para novos convertidos.',
    duracao: '3 meses',
    modulos: 12,
    requisitos: ['Aceitar Jesus como Salvador', 'Comprometer-se com a igreja'],
    objetivos: [
      'Entender o plano de salvação',
      'Aprender a orar e ler a Bíblia',
      'Conhecer doutrinas básicas',
      'Integrar-se em uma célula'
    ]
  },
  {
    id: '2',
    nivel: 'discipulo',
    nome: 'Vida de Discípulo',
    icon: BookOpen,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/30',
    descricao: 'Aprofundamento na Palavra e desenvolvimento do caráter cristão.',
    duracao: '6 meses',
    modulos: 24,
    requisitos: ['Concluir Fundamentos da Fé', 'Batismo nas águas', 'Frequência regular'],
    objetivos: [
      'Desenvolver vida devocional consistente',
      'Praticar discip ulos espirituais',
      'Servir na igreja',
      'Começar a discipular alguém'
    ]
  },
  {
    id: '3',
    nivel: 'lider_celula',
    nome: 'Formação de Líder de Célula',
    icon: Users,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/30',
    descricao: 'Capacitação para liderar células e fazer discípulos.',
    duracao: '9 meses',
    modulos: 36,
    requisitos: [
      'Concluir Vida de Discípulo',
      'Estar discipulando pelo menos 1 pessoa',
      'Aprovação do líder'
    ],
    objetivos: [
      'Liderar uma célula com excelência',
      'Multiplicar discípulos',
      'Desenvolver habilidades de liderança',
      'Preparar novos líderes'
    ]
  },
  {
    id: '4',
    nivel: 'lider_geracao',
    nome: 'Liderança de Geração',
    icon: UserCog,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    borderColor: 'border-orange-500/30',
    descricao: 'Liderança de múltiplas células e formação de líderes.',
    duracao: '12 meses',
    modulos: 48,
    requisitos: [
      'Concluir Formação de Líder de Célula',
      'Ter multiplicado célula',
      'Estar treinando novos líderes'
    ],
    objetivos: [
      'Supervisionar múltiplas células',
      'Formar líderes de células',
      'Desenvolver estratégias de multiplicação',
      'Cuidar pastoral dos líderes'
    ]
  },
  {
    id: '5',
    nivel: 'pastor',
    nome: 'Ministério Pastoral',
    icon: Church,
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
    descricao: 'Chamado e preparo para o ministério pastoral pleno.',
    duracao: '24+ meses',
    modulos: 60,
    requisitos: [
      'Concluir Liderança de Geração',
      'Chamado ministerial confirmado',
      'Aprovação da liderança sênior'
    ],
    objetivos: [
      'Exercer ministério pastoral completo',
      'Pregar e ensinar com autoridade',
      'Desenvolver visão de igreja',
      'Formar pastores e líderes'
    ]
  }
];

interface TrilhosOverviewProps {
  userId: string;
  currentLevel?: string;
  onSelectTrilho: (trilho: Trilho) => void;
}

export default function TrilhosOverview({ userId, currentLevel, onSelectTrilho }: TrilhosOverviewProps) {
  const [selectedTrilho, setSelectedTrilho] = useState<string | null>(null);

  const getCurrentLevelIndex = () => {
    return TRILHOS.findIndex(t => t.nivel === currentLevel);
  };

  const currentIndex = getCurrentLevelIndex();

  function handleSelectTrilho(trilho: Trilho) {
    setSelectedTrilho(trilho.id);
    onSelectTrilho(trilho);
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-3">
          <TrendingUp className="text-purple-400" size={36} />
          5 Trilhos do Modelo Barnabé
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Jornada de discipulado progressivo: do novo convertido ao ministério pastoral
        </p>
      </div>

      {/* Current Level Banner */}
      {currentLevel && (
        <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-purple-500/30 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-purple-500/20 rounded-xl">
              <Award className="text-purple-400" size={32} />
            </div>
            <div className="flex-1">
              <p className="text-gray-400 text-sm mb-1">Seu nível atual:</p>
              <p className="text-2xl font-bold text-white">
                {TRILHOS[currentIndex]?.nome || 'Não definido'}
              </p>
              <p className="text-purple-300 text-sm mt-1">
                Trilho {currentIndex + 1} de 5 • Em andamento
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm mb-1">Progresso:</p>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                    style={{ width: `${((currentIndex + 1) / 5) * 100}%` }}
                  />
                </div>
                <span className="text-white font-bold">{Math.round(((currentIndex + 1) / 5) * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trilhos Grid */}
      <div className="space-y-4">
        {TRILHOS.map((trilho, index) => {
          const isCompleted = currentIndex > index;
          const isCurrent = currentIndex === index;
          const isLocked = currentIndex < index - 1;
          const Icon = trilho.icon;

          return (
            <button
              key={trilho.id}
              onClick={() => !isLocked && handleSelectTrilho(trilho)}
              disabled={isLocked}
              className={`w-full text-left p-6 rounded-2xl border-2 transition-all hover:scale-[1.02] ${
                isCompleted
                  ? 'bg-gradient-to-r from-green-900/20 to-green-800/10 border-green-500/50'
                  : isCurrent
                  ? `bg-gradient-to-r ${trilho.bgColor} ${trilho.borderColor} border-2`
                  : isLocked
                  ? 'bg-gray-900/50 border-gray-800 opacity-50 cursor-not-allowed'
                  : 'bg-gray-900 border-gray-700 hover:border-purple-500/50'
              }`}
            >
              <div className="flex items-start gap-6">
                {/* Icon & Level Number */}
                <div className="flex-shrink-0">
                  <div className={`relative p-4 rounded-2xl ${trilho.bgColor} border ${trilho.borderColor}`}>
                    <Icon className={trilho.color} size={40} />
                    {isCompleted && (
                      <div className="absolute -top-2 -right-2 p-1 bg-green-500 rounded-full">
                        <CheckCircle2 size={20} className="text-white" />
                      </div>
                    )}
                  </div>
                  <div className="mt-2 text-center">
                    <span className="text-xs text-gray-400">Nível</span>
                    <p className="text-xl font-bold text-white">{index + 1}</p>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
                        {trilho.nome}
                        {isCurrent && (
                          <span className="px-3 py-1 bg-purple-500/30 text-purple-300 text-xs rounded-full font-medium">
                            ATUAL
                          </span>
                        )}
                        {isCompleted && (
                          <span className="px-3 py-1 bg-green-500/30 text-green-300 text-xs rounded-full font-medium">
                            CONCLUÍDO
                          </span>
                        )}
                        {isLocked && (
                          <span className="px-3 py-1 bg-gray-500/30 text-gray-400 text-xs rounded-full font-medium">
                            BLOQUEADO
                          </span>
                        )}
                      </h3>
                      <p className="text-gray-400">{trilho.descricao}</p>
                    </div>
                    <ChevronRight className={`${trilho.color} flex-shrink-0`} size={24} />
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Clock className="text-gray-400" size={16} />
                      <span className="text-sm text-gray-300">{trilho.duracao}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="text-gray-400" size={16} />
                      <span className="text-sm text-gray-300">{trilho.modulos} módulos</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="text-gray-400" size={16} />
                      <span className="text-sm text-gray-300">{trilho.objetivos.length} objetivos</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {isCurrent && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-400">Progresso neste trilho:</span>
                        <span className="text-xs text-purple-300 font-medium">45% concluído</span>
                      </div>
                      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full w-[45%] bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
                      </div>
                    </div>
                  )}

                  {/* Requirements Preview */}
                  {!isLocked && (
                    <div className="flex flex-wrap gap-2">
                      {trilho.requisitos.slice(0, 2).map((req, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-gray-800 text-gray-300 text-xs rounded-full border border-gray-700"
                        >
                          {req}
                        </span>
                      ))}
                      {trilho.requisitos.length > 2 && (
                        <span className="px-3 py-1 bg-gray-800 text-gray-400 text-xs rounded-full border border-gray-700">
                          +{trilho.requisitos.length - 2} mais
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Info Footer */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
        <p className="text-blue-300 font-medium mb-2">ℹ️ Como funciona?</p>
        <p className="text-gray-300 text-sm">
          Cada trilho possui módulos, lições e avaliações. Você avança ao completar os requisitos
          e demonstrar maturidade no nível atual. Seu discipulador acompanha seu progresso e
          valida sua prontidão para o próximo nível.
        </p>
      </div>
    </div>
  );
}
