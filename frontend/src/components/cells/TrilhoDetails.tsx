/**
 * 📚 Detalhes de um Trilho Específico
 * 
 * Módulos, lições e progresso de um trilho do Modelo Barnabé
 */

import { useState } from 'react';
import { 
  BookOpen, 
  PlayCircle, 
  CheckCircle2, 
  Lock, 
  Clock,
  Award,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';

interface Lesson {
  id: string;
  numero: number;
  titulo: string;
  descricao: string;
  duracao: string;
  concluida: boolean;
  tipo: 'video' | 'leitura' | 'atividade' | 'avaliacao';
}

interface Module {
  id: string;
  numero: number;
  titulo: string;
  descricao: string;
  licoes: Lesson[];
  progresso: number;
  bloqueado: boolean;
}

interface TrilhoDetailsProps {
  trilhoId: string;
  trilhoNome: string;
  userId: string;
  modules: Module[];
  onStartLesson: (lessonId: string) => void;
}

export default function TrilhoDetails({ 
  trilhoId, 
  trilhoNome, 
  userId, 
  modules, 
  onStartLesson 
}: TrilhoDetailsProps) {
  const [expandedModule, setExpandedModule] = useState<string | null>(modules[0]?.id || null);

  function toggleModule(moduleId: string) {
    setExpandedModule(expandedModule === moduleId ? null : moduleId);
  }

  const totalLessons = modules.reduce((acc, mod) => acc + mod.licoes.length, 0);
  const completedLessons = modules.reduce(
    (acc, mod) => acc + mod.licoes.filter(l => l.concluida).length, 
    0
  );
  const overallProgress = Math.round((completedLessons / totalLessons) * 100);

  const getTypeIcon = (tipo: string) => {
    switch (tipo) {
      case 'video': return <PlayCircle size={16} className="text-blue-400" />;
      case 'leitura': return <FileText size={16} className="text-purple-400" />;
      case 'atividade': return <BookOpen size={16} className="text-orange-400" />;
      case 'avaliacao': return <Award size={16} className="text-red-400" />;
      default: return <BookOpen size={16} className="text-gray-400" />;
    }
  };

  const getTypeLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      'video': 'Vídeo',
      'leitura': 'Leitura',
      'atividade': 'Atividade',
      'avaliacao': 'Avaliação'
    };
    return labels[tipo] || tipo;
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-purple-500/30 rounded-2xl p-6">
        <h2 className="text-3xl font-bold text-white mb-2">{trilhoNome}</h2>
        <div className="flex items-center gap-6 text-gray-300">
          <span>{modules.length} módulos</span>
          <span>•</span>
          <span>{totalLessons} lições</span>
          <span>•</span>
          <span>{completedLessons} concluídas</span>
        </div>
        
        {/* Overall Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Progresso Total:</span>
            <span className="text-sm font-bold text-white">{overallProgress}%</span>
          </div>
          <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Modules List */}
      <div className="space-y-4">
        {modules.map((module, moduleIndex) => (
          <div
            key={module.id}
            className={`bg-gray-900 border rounded-2xl overflow-hidden transition-all ${
              module.bloqueado 
                ? 'border-gray-700 opacity-60' 
                : 'border-purple-500/30 hover:border-purple-500/50'
            }`}
          >
            {/* Module Header */}
            <button
              onClick={() => !module.bloqueado && toggleModule(module.id)}
              disabled={module.bloqueado}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                  module.bloqueado 
                    ? 'bg-gray-800 text-gray-600'
                    : module.progresso === 100
                    ? 'bg-green-500/20 text-green-300'
                    : 'bg-purple-500/20 text-purple-300'
                }`}>
                  {module.bloqueado ? (
                    <Lock size={24} />
                  ) : module.progresso === 100 ? (
                    <CheckCircle2 size={24} />
                  ) : (
                    `M${module.numero}`
                  )}
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    {module.titulo}
                    {module.bloqueado && (
                      <span className="px-2 py-1 bg-gray-700 text-gray-400 text-xs rounded-full">
                        BLOQUEADO
                      </span>
                    )}
                  </h3>
                  <p className="text-sm text-gray-400">{module.descricao}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>{module.licoes.length} lições</span>
                    <span>•</span>
                    <span>{module.licoes.filter(l => l.concluida).length} concluídas</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {!module.bloqueado && (
                  <>
                    <div className="text-right">
                      <p className="text-sm text-gray-400 mb-1">Progresso</p>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-purple-500 rounded-full transition-all"
                            style={{ width: `${module.progresso}%` }}
                          />
                        </div>
                        <span className="text-white font-bold text-sm">{module.progresso}%</span>
                      </div>
                    </div>
                    {expandedModule === module.id ? (
                      <ChevronUp className="text-gray-400" size={24} />
                    ) : (
                      <ChevronDown className="text-gray-400" size={24} />
                    )}
                  </>
                )}
              </div>
            </button>

            {/* Lessons List */}
            {expandedModule === module.id && !module.bloqueado && (
              <div className="border-t border-gray-800 bg-gray-800/30">
                <div className="p-4 space-y-2">
                  {module.licoes.map((lesson, lessonIndex) => (
                    <button
                      key={lesson.id}
                      onClick={() => onStartLesson(lesson.id)}
                      className={`w-full p-4 rounded-xl border transition-all text-left ${
                        lesson.concluida
                          ? 'bg-green-500/10 border-green-500/30 hover:bg-green-500/20'
                          : 'bg-gray-900/50 border-gray-700 hover:border-purple-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                          lesson.concluida 
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-700 text-gray-300'
                        }`}>
                          {lesson.concluida ? (
                            <CheckCircle2 size={18} />
                          ) : (
                            <span className="font-bold text-sm">{lesson.numero}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-white font-medium">{lesson.titulo}</h4>
                          <p className="text-sm text-gray-400 line-clamp-1">{lesson.descricao}</p>
                        </div>
                        <div className="flex items-center gap-4 flex-shrink-0">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(lesson.tipo)}
                            <span className="text-xs text-gray-400">{getTypeLabel(lesson.tipo)}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-400">
                            <Clock size={14} />
                            <span className="text-xs">{lesson.duracao}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
        <p className="text-purple-300 text-sm">
          💡 <strong>Dica:</strong> Complete as lições em ordem para desbloquear os próximos módulos.
          Cada módulo deve ser concluído com no mínimo 70% de aproveitamento.
        </p>
      </div>
    </div>
  );
}
