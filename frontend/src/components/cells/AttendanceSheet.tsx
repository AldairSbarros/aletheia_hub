/**
 * ✅ Folha de Presença
 * 
 * Controle de presença dos membros em reuniões de célula
 */

import { useState, useEffect } from 'react';
import { Check, X, Users, UserPlus, Save } from 'lucide-react';
import { Attendance, registerAttendance } from '../../services/cellService';

interface Member {
  id: string;
  nome: string;
  nivel?: string;
  foto?: string;
}

interface AttendanceSheetProps {
  reuniaoId: string;
  members: Member[];
  onClose: () => void;
}

export default function AttendanceSheet({ reuniaoId, members, onClose }: AttendanceSheetProps) {
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  const [visitors, setVisitors] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  // Inicializa todos como ausentes
  useEffect(() => {
    const initialAttendance: Record<string, boolean> = {};
    members.forEach(member => {
      initialAttendance[member.id] = false;
    });
    setAttendance(initialAttendance);
  }, [members]);

  function toggleAttendance(memberId: string) {
    setAttendance(prev => ({
      ...prev,
      [memberId]: !prev[memberId]
    }));
  }

  function handleVisitorChange(index: number, value: string) {
    const newVisitors = [...visitors];
    newVisitors[index] = value;
    setVisitors(newVisitors);
  }

  function addVisitor() {
    setVisitors([...visitors, '']);
  }

  function removeVisitor(index: number) {
    setVisitors(visitors.filter((_, i) => i !== index));
  }

  async function handleSave() {
    try {
      setLoading(true);

      // Registrar presença de cada membro
      for (const memberId of Object.keys(attendance)) {
        await registerAttendance({
          reuniao_id: reuniaoId,
          membro_id: memberId,
          presente: attendance[memberId],
          visitante: false
        });
      }

      // Registrar visitantes
      const validVisitors = visitors.filter(v => v.trim() !== '');
      for (const visitorName of validVisitors) {
        await registerAttendance({
          reuniao_id: reuniaoId,
          membro_id: `visitor-${Date.now()}-${Math.random()}`, // ID temporário
          presente: true,
          visitante: true,
          observacoes: `Visitante: ${visitorName}`
        });
      }

      setSaved(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      alert(error.message || 'Erro ao salvar presença');
    } finally {
      setLoading(false);
    }
  }

  const presentes = Object.values(attendance).filter(Boolean).length;
  const ausentes = members.length - presentes;
  const totalVisitantes = visitors.filter(v => v.trim() !== '').length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#1a1f2e] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-white" />
              <div>
                <h2 className="text-2xl font-bold text-white">Folha de Presença</h2>
                <p className="text-blue-100 text-sm">
                  {presentes} presentes · {ausentes} ausentes · {totalVisitantes} visitantes
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Mensagem de Sucesso */}
          {saved && (
            <div className="bg-green-900/20 border border-green-500 text-green-300 p-4 rounded-lg flex items-center gap-3">
              <Check className="w-5 h-5" />
              <p>Presença registrada com sucesso!</p>
            </div>
          )}

          {/* Lista de Membros */}
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Membros da Célula</h3>
            <div className="space-y-2">
              {members.map(member => (
                <button
                  key={member.id}
                  onClick={() => toggleAttendance(member.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    attendance[member.id]
                      ? 'bg-green-900/20 border-green-500'
                      : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      attendance[member.id]
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-700 text-gray-400'
                    }`}>
                      {member.nome.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-white">{member.nome}</p>
                      {member.nivel && (
                        <p className="text-sm text-gray-400 capitalize">
                          {member.nivel.replace('_', ' ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    attendance[member.id]
                      ? 'bg-green-500'
                      : 'bg-gray-700'
                  }`}>
                    {attendance[member.id] ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : (
                      <X className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Visitantes */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-400" />
                Visitantes
              </h3>
              <button
                onClick={addVisitor}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Adicionar Visitante
              </button>
            </div>

            {visitors.length === 0 || (visitors.length === 1 && visitors[0] === '') ? (
              <div className="text-center p-8 bg-gray-800/30 rounded-lg border border-gray-700">
                <UserPlus className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">Nenhum visitante ainda</p>
              </div>
            ) : (
              <div className="space-y-2">
                {visitors.map((visitor, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={visitor}
                      onChange={(e) => handleVisitorChange(index, e.target.value)}
                      placeholder="Nome do visitante"
                      className="flex-1 px-4 py-3 bg-[#0d1117] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      onClick={() => removeVisitor(index)}
                      className="px-3 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Resumo */}
          <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-500/30 rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">Resumo da Reunião</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400">{presentes}</div>
                <div className="text-sm text-gray-400">Presentes</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-400">{ausentes}</div>
                <div className="text-sm text-gray-400">Ausentes</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400">{totalVisitantes}</div>
                <div className="text-sm text-gray-400">Visitantes</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-700">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={loading || saved}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                  Salvando...
                </>
              ) : saved ? (
                <>
                  <Check className="w-4 h-4" />
                  Salvo!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Salvar Presença
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
