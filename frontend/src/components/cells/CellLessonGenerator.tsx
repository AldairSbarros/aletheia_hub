import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Sparkles, BookOpen, Users, Clock, Send, Copy, Download,
  Check, AlertCircle, Lightbulb, MessageSquare, Target
} from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import ReactMarkdown from 'react-markdown';

/**
 * 🏠 CELL LESSON GENERATOR - GERADOR DE LIÇÕES PARA CÉLULAS
 * 
 * Componente que permite líderes de célula gerarem lições
 * personalizadas usando IA para suas reuniões semanais.
 * 
 * Integra com:
 * - CellLessonService (backend)
 * - Gemini/Groq IA
 * - CellMeetings.tsx (pode ser incorporado)
 */

interface CellLessonProps {
  cellId: number;
  cellName: string;
  onLessonGenerated?: (lesson: any) => void;
}

interface GeneratedLesson {
  titulo: string;
  tema: string;
  duracao: number;
  tipo: string;
  quebra_gelo: {
    atividade: string;
    tempo: number;
  };
  introducao: string;
  passagem_biblica: {
    referencia: string;
    texto: string;
    contexto: string;
  };
  desenvolvimento: Array<{
    ponto: string;
    explicacao: string;
    exemplo: string;
    aplicacao: string;
  }>;
  perguntas_discussao: string[];
  atividade_pratica: {
    titulo: string;
    descricao: string;
    como_medir: string;
  };
  oracao_final: {
    pontos: string[];
    modelo: string;
  };
  recursos_adicionais: string[];
  generated_at: string;
  provider: string;
}

export function CellLessonGenerator({ cellId, cellName, onLessonGenerated }: CellLessonProps) {
  const [tema, setTema] = useState('');
  const [duracao, setDuracao] = useState(45);
  const [tipo, setTipo] = useState('estudo');
  const [provider, setProvider] = useState('gemini');
  const [generating, setGenerating] = useState(false);
  const [generatedLesson, setGeneratedLesson] = useState<GeneratedLesson | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);

  // Carregar templates
  const loadTemplates = async () => {
    try {
      const response = await api.get(`/cells/cells/${cellId}/lessons/templates`);
      setTemplates(response.data.templates);
      setShowTemplates(true);
    } catch (error) {
      console.error('Erro ao carregar templates:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os templates',
        variant: 'destructive'
      });
    }
  };

  // Gerar lição
  const handleGenerateLesson = async () => {
    if (!tema.trim()) {
      toast({
        title: 'Atenção',
        description: 'Digite um tema para a lição',
        variant: 'destructive'
      });
      return;
    }

    setGenerating(true);
    try {
      const response = await api.post(`/cells/cells/${cellId}/lessons/generate`, {
        tema,
        duracao,
        tipo,
        provider
      });

      const lesson = response.data.lesson;
      setGeneratedLesson(lesson);
      
      toast({
        title: 'Sucesso!',
        description: 'Lição gerada com sucesso pela IA'
      });

      // Callback opcional
      onLessonGenerated?.(lesson);
    } catch (error: any) {
      console.error('Erro ao gerar lição:', error);
      toast({
        title: 'Erro',
        description: error.response?.data?.detail || 'Não foi possível gerar a lição',
        variant: 'destructive'
      });
    } finally {
      setGenerating(false);
    }
  };

  // Copiar lição
  const handleCopyLesson = () => {
    if (!generatedLesson) return;
    
    const lessonText = formatLessonForCopy(generatedLesson);
    navigator.clipboard.writeText(lessonText);
    
    toast({
      title: 'Copiado!',
      description: 'Lição copiada para a área de transferência'
    });
  };

  // Baixar como PDF (placeholder)
  const handleDownloadPDF = () => {
    toast({
      title: 'Em breve',
      description: 'Download de PDF será implementado em breve'
    });
  };

  // Formatar lição para copiar
  const formatLessonForCopy = (lesson: GeneratedLesson): string => {
    return `
📚 ${lesson.titulo}

🎯 Tema: ${lesson.tema}
⏱️ Duração: ${lesson.duracao} minutos
📖 Tipo: ${lesson.tipo}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎲 QUEBRA-GELO (${lesson.quebra_gelo.tempo}min)
${lesson.quebra_gelo.atividade}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📖 INTRODUÇÃO
${lesson.introducao}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📕 PASSAGEM BÍBLICA
${lesson.passagem_biblica.referencia}

"${lesson.passagem_biblica.texto}"

Contexto: ${lesson.passagem_biblica.contexto}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 DESENVOLVIMENTO

${lesson.desenvolvimento.map((ponto, i) => `
${i + 1}. ${ponto.ponto}

Explicação: ${ponto.explicacao}

Exemplo: ${ponto.exemplo}

Aplicação: ${ponto.aplicacao}
`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

❓ PERGUNTAS PARA DISCUSSÃO

${lesson.perguntas_discussao.map((p, i) => `${i + 1}. ${p}`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ ATIVIDADE PRÁTICA
${lesson.atividade_pratica.titulo}

${lesson.atividade_pratica.descricao}

Como medir: ${lesson.atividade_pratica.como_medir}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🙏 ORAÇÃO FINAL

Pontos de oração:
${lesson.oracao_final.pontos.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Modelo de oração:
${lesson.oracao_final.modelo}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📚 RECURSOS ADICIONAIS
${lesson.recursos_adicionais.map((r, i) => `${i + 1}. ${r}`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Gerado por EklesIA em ${new Date(lesson.generated_at).toLocaleString('pt-BR')}
`.trim();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            Gerar Lição com IA
          </CardTitle>
          <CardDescription>
            Célula: <strong>{cellName}</strong> - Crie lições personalizadas para suas reuniões
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Formulário */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Tema */}
            <div className="space-y-2 md:col-span-2">
              <Label>Tema da Lição</Label>
              <Input
                placeholder="Ex: Oração: Comunicação com Deus"
                value={tema}
                onChange={(e) => setTema(e.target.value)}
              />
            </div>

            {/* Tipo */}
            <div className="space-y-2">
              <Label>Tipo de Reunião</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="estudo">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      Estudo Bíblico
                    </div>
                  </SelectItem>
                  <SelectItem value="devocional">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4" />
                      Devocional
                    </div>
                  </SelectItem>
                  <SelectItem value="evangelistico">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Evangelístico
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Duração */}
            <div className="space-y-2">
              <Label>Duração (minutos)</Label>
              <Select value={duracao.toString()} onValueChange={(v) => setDuracao(parseInt(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutos</SelectItem>
                  <SelectItem value="45">45 minutos</SelectItem>
                  <SelectItem value="60">60 minutos</SelectItem>
                  <SelectItem value="90">90 minutos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Provider */}
            <div className="space-y-2">
              <Label>Modelo de IA</Label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gemini">Gemini (Google)</SelectItem>
                  <SelectItem value="groq">Groq (Llama)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Botões */}
          <div className="flex gap-2">
            <Button 
              className="flex-1" 
              onClick={handleGenerateLesson}
              disabled={generating}
            >
              {generating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Gerando...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Gerar Lição
                </>
              )}
            </Button>
            <Button variant="outline" onClick={loadTemplates}>
              <Lightbulb className="h-4 w-4 mr-2" />
              Templates
            </Button>
          </div>

          {/* Alert de dica */}
          <Alert>
            <Lightbulb className="h-4 w-4" />
            <AlertDescription>
              <strong>Dica:</strong> Seja específico no tema. Ex: "Oração: Como orar pelos filhos" 
              é melhor que apenas "Oração".
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Lição Gerada */}
      {generatedLesson && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-green-500" />
                  {generatedLesson.titulo}
                </CardTitle>
                <CardDescription>
                  <Badge variant="outline" className="mr-2">{generatedLesson.tipo}</Badge>
                  <Clock className="inline h-3 w-3 mr-1" />
                  {generatedLesson.duracao}min
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyLesson}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="preview">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="preview">Visualização</TabsTrigger>
                <TabsTrigger value="formatted">Texto Formatado</TabsTrigger>
              </TabsList>

              {/* Preview visual */}
              <TabsContent value="preview" className="space-y-6 mt-4">
                {/* Quebra-gelo */}
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    🎲 Quebra-Gelo ({generatedLesson.quebra_gelo.tempo}min)
                  </h3>
                  <p className="text-muted-foreground">{generatedLesson.quebra_gelo.atividade}</p>
                </div>

                {/* Introdução */}
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    📖 Introdução
                  </h3>
                  <p className="text-muted-foreground">{generatedLesson.introducao}</p>
                </div>

                {/* Passagem Bíblica */}
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    📕 Passagem Bíblica
                  </h3>
                  <Badge className="mb-2">{generatedLesson.passagem_biblica.referencia}</Badge>
                  <blockquote className="border-l-4 border-purple-500 pl-4 italic text-muted-foreground mb-2">
                    "{generatedLesson.passagem_biblica.texto}"
                  </blockquote>
                  <p className="text-sm text-muted-foreground">
                    <strong>Contexto:</strong> {generatedLesson.passagem_biblica.contexto}
                  </p>
                </div>

                {/* Desenvolvimento */}
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                    💡 Desenvolvimento
                  </h3>
                  <div className="space-y-4">
                    {generatedLesson.desenvolvimento.map((ponto, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <CardTitle className="text-md">{index + 1}. {ponto.ponto}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                          <p><strong>Explicação:</strong> {ponto.explicacao}</p>
                          <p><strong>Exemplo:</strong> {ponto.exemplo}</p>
                          <p><strong>Aplicação:</strong> {ponto.aplicacao}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Perguntas */}
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    ❓ Perguntas para Discussão
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    {generatedLesson.perguntas_discussao.map((pergunta, index) => (
                      <li key={index}>{pergunta}</li>
                    ))}
                  </ul>
                </div>

                {/* Atividade Prática */}
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    ✅ Atividade Prática
                  </h3>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-md">{generatedLesson.atividade_pratica.titulo}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <p>{generatedLesson.atividade_pratica.descricao}</p>
                      <p><strong>Como medir:</strong> {generatedLesson.atividade_pratica.como_medir}</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Oração */}
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    🙏 Oração Final
                  </h3>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Pontos de oração:</p>
                    <ul className="list-disc list-inside text-muted-foreground text-sm">
                      {generatedLesson.oracao_final.pontos.map((ponto, index) => (
                        <li key={index}>{ponto}</li>
                      ))}
                    </ul>
                    <p className="text-sm mt-2"><strong>Modelo:</strong></p>
                    <p className="text-sm text-muted-foreground italic">{generatedLesson.oracao_final.modelo}</p>
                  </div>
                </div>

                {/* Recursos Adicionais */}
                {generatedLesson.recursos_adicionais.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                      📚 Recursos Adicionais
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground text-sm space-y-1">
                      {generatedLesson.recursos_adicionais.map((recurso, index) => (
                        <li key={index}>{recurso}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </TabsContent>

              {/* Texto formatado */}
              <TabsContent value="formatted" className="mt-4">
                <Textarea
                  value={formatLessonForCopy(generatedLesson)}
                  readOnly
                  className="min-h-[600px] font-mono text-sm"
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
