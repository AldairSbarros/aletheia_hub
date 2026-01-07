import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Users, TrendingUp, BookOpen, Heart, Check, X,
  Clock, Calendar, AlertCircle, Award, ChevronRight
} from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';

/**
 * 📊 CELL PROGRESS DASHBOARD
 * 
 * Dashboard simplificado para líderes de célula acompanharem:
 * - Engajamento dos membros
 * - Lições geradas e utilizadas
 * - Membros ativos vs inativos
 * - Próximas reuniões
 */

interface CellDashboardProps {
  cellId: number;
  cellName: string;
}

interface DashboardData {
  cell: {
    id: number;
    name: string;
    leader: number;
    total_members: number;
  };
  periodo: string;
  stats: {
    lessons_generated: number;
    lessons_completed: number;
    engagement_rate: number;
    active_members: number;
    average_rating: number;
  };
  recent_lessons: Array<{
    id: number;
    titulo: string;
    tema: string;
    generated_at: string;
    completed_count: number;
  }>;
  active_members: Array<{
    id: number;
    name: string;
    last_activity: string;
    lessons_completed: number;
  }>;
  inactive_members: Array<{
    id: number;
    name: string;
    days_inactive: number;
  }>;
}

export function CellProgressDashboard({ cellId, cellName }: CellDashboardProps) {
  const [periodo, setPeriodo] = useState('mes');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);

  // Carregar dados do dashboard
  const loadDashboard = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/cells/cells/${cellId}/dashboard`, {
        params: { periodo }
      });
      
      setDashboardData(response.data.dashboard);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os dados',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [cellId, periodo]);

  if (loading || !dashboardData) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500" />
      </div>
    );
  }

  const { stats } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard da Célula</h2>
          <p className="text-muted-foreground">{cellName}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={periodo === 'semana' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPeriodo('semana')}
          >
            Semana
          </Button>
          <Button
            variant={periodo === 'mes' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPeriodo('mes')}
          >
            Mês
          </Button>
          <Button
            variant={periodo === 'trimestre' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPeriodo('trimestre')}
          >
            Trimestre
          </Button>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total de Membros */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total de Membros</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.cell.total_members}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.active_members} ativos ({Math.round((stats.active_members / dashboardData.cell.total_members) * 100)}%)
            </p>
          </CardContent>
        </Card>

        {/* Lições Geradas */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Lições Geradas</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lessons_generated}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.lessons_completed} concluídas
            </p>
          </CardContent>
        </Card>

        {/* Taxa de Engajamento */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Engajamento</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.engagement_rate.toFixed(1)}%</div>
            <Progress value={stats.engagement_rate} className="mt-2" />
          </CardContent>
        </Card>

        {/* Avaliação Média */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avaliação</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.average_rating.toFixed(1)} ⭐</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.average_rating >= 4.5 ? 'Excelente!' : stats.average_rating >= 4 ? 'Muito bom' : 'Bom'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs com Detalhes */}
      <Tabs defaultValue="recent">
        <TabsList>
          <TabsTrigger value="recent">Lições Recentes</TabsTrigger>
          <TabsTrigger value="active">Membros Ativos</TabsTrigger>
          <TabsTrigger value="inactive">
            Atenção Necessária
            {dashboardData.inactive_members.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {dashboardData.inactive_members.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Lições Recentes */}
        <TabsContent value="recent">
          <Card>
            <CardHeader>
              <CardTitle>Lições Recentes</CardTitle>
              <CardDescription>
                Lições geradas nos últimos {periodo === 'semana' ? '7 dias' : periodo === 'mes' ? '30 dias' : '90 dias'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData.recent_lessons.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.recent_lessons.map(lesson => (
                    <div key={lesson.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{lesson.titulo}</p>
                        <p className="text-sm text-muted-foreground">{lesson.tema}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-sm text-muted-foreground">
                          <Check className="inline h-4 w-4 mr-1 text-green-500" />
                          {lesson.completed_count}/{dashboardData.cell.total_members}
                        </div>
                        <Button variant="ghost" size="sm">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Nenhuma lição gerada ainda</p>
                  <p className="text-sm">Comece gerando sua primeira lição!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Membros Ativos */}
        <TabsContent value="active">
          <Card>
            <CardHeader>
              <CardTitle>Membros Ativos</CardTitle>
              <CardDescription>
                Membros com atividade recente
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData.active_members.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.active_members.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <Users className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Última atividade: {new Date(member.last_activity).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">
                          {member.lessons_completed} lições
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Nenhum membro ativo registrado</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Membros Inativos */}
        <TabsContent value="inactive">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                Membros que Precisam de Atenção
              </CardTitle>
              <CardDescription>
                Membros sem atividade recente
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData.inactive_members.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.inactive_members.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-3 border border-orange-200 rounded-lg bg-orange-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                          <AlertCircle className="h-5 w-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm text-orange-600">
                            Inativo há {member.days_inactive} dias
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          Enviar Mensagem
                        </Button>
                        <Button size="sm">
                          Agendar Contato
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-green-600">
                  <Check className="h-12 w-12 mx-auto mb-3" />
                  <p className="font-medium">Todos os membros estão ativos! 🎉</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Continue o bom trabalho!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
