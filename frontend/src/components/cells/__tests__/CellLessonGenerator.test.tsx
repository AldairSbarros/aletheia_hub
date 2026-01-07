/**
 * Tests for CellLessonGenerator component
 * Tests lesson generation form, AI integration, and UI interactions
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CellLessonGenerator } from '@/components/cells/CellLessonGenerator';
import * as api from '@/lib/api';

// Mock API module
vi.mock('@/lib/api', () => ({
  post: vi.fn(),
}));

// Mock toast notifications
vi.mock('@/components/ui/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

describe('CellLessonGenerator', () => {
  const mockProps = {
    cellId: 1,
    cellName: 'Célula Alfa',
    onLessonGenerated: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('renders the component with correct title', () => {
      render(<CellLessonGenerator {...mockProps} />);
      
      expect(screen.getByText(/Gerar Lição para Célula Alfa/i)).toBeInTheDocument();
    });

    it('renders all form fields', () => {
      render(<CellLessonGenerator {...mockProps} />);
      
      expect(screen.getByLabelText(/Tema da Lição/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Tipo de Lição/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Duração/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Provider de IA/i)).toBeInTheDocument();
    });

    it('renders generate button', () => {
      render(<CellLessonGenerator {...mockProps} />);
      
      expect(screen.getByRole('button', { name: /Gerar Lição/i })).toBeInTheDocument();
    });

    it('renders templates button', () => {
      render(<CellLessonGenerator {...mockProps} />);
      
      expect(screen.getByRole('button', { name: /Templates/i })).toBeInTheDocument();
    });

    it('displays tip alert', () => {
      render(<CellLessonGenerator {...mockProps} />);
      
      expect(screen.getByText(/Dica/i)).toBeInTheDocument();
      expect(screen.getByText(/seja específico/i)).toBeInTheDocument();
    });
  });

  describe('Form Interactions', () => {
    it('allows typing in tema input', async () => {
      const user = userEvent.setup();
      render(<CellLessonGenerator {...mockProps} />);
      
      const temaInput = screen.getByLabelText(/Tema da Lição/i);
      await user.type(temaInput, 'Oração: Falando com Deus');
      
      expect(temaInput).toHaveValue('Oração: Falando com Deus');
    });

    it('allows selecting lesson type', async () => {
      const user = userEvent.setup();
      render(<CellLessonGenerator {...mockProps} />);
      
      const tipoSelect = screen.getByLabelText(/Tipo de Lição/i);
      await user.selectOptions(tipoSelect, 'devocional');
      
      expect(tipoSelect).toHaveValue('devocional');
    });

    it('allows selecting duration', async () => {
      const user = userEvent.setup();
      render(<CellLessonGenerator {...mockProps} />);
      
      const duracaoSelect = screen.getByLabelText(/Duração/i);
      await user.selectOptions(duracaoSelect, '60');
      
      expect(duracaoSelect).toHaveValue('60');
    });

    it('allows selecting AI provider', async () => {
      const user = userEvent.setup();
      render(<CellLessonGenerator {...mockProps} />);
      
      const providerSelect = screen.getByLabelText(/Provider de IA/i);
      await user.selectOptions(providerSelect, 'groq');
      
      expect(providerSelect).toHaveValue('groq');
    });
  });

  describe('Lesson Generation', () => {
    const mockLesson = {
      titulo: 'Oração: Comunicação com Deus',
      tema: 'oração',
      duracao: 45,
      tipo: 'estudo',
      quebra_gelo: {
        atividade: 'Compartilhar experiência de oração',
        tempo: 5,
      },
      introducao: 'A oração é a forma mais direta de comunicação com Deus...',
      passagem_biblica: {
        referencia: 'Mateus 6:9-13',
        texto: 'Pai nosso que estás nos céus...',
        contexto: 'Jesus ensina os discípulos a orar',
      },
      desenvolvimento: [
        {
          ponto: 'Adoração',
          explicacao: 'Começamos reconhecendo quem Deus é...',
          exemplo: 'Como o salmista faz em Salmo 103',
          aplicacao: 'Reserve tempo para adorar antes de pedir',
        },
      ],
      perguntas_discussao: [
        'Como você costuma começar suas orações?',
        'Qual foi a última vez que viu uma oração sendo respondida?',
      ],
      atividade_pratica: {
        titulo: 'Desafio da Semana',
        descricao: 'Ore por 5 minutos diariamente',
        como_medir: 'Anote no diário espiritual',
      },
      oracao_final: {
        pontos: ['Agradecimentos', 'Petições pelos membros'],
        modelo: 'Pai, obrigado por nos ensinar a orar...',
      },
      recursos_adicionais: [
        "Livro: 'O Poder da Oração' por John Smith",
        'Vídeo: Série sobre oração no YouTube',
      ],
    };

    it('generates lesson successfully', async () => {
      const user = userEvent.setup();
      const mockPost = vi.mocked(api.post);
      mockPost.mockResolvedValue({
        data: {
          success: true,
          lesson: mockLesson,
        },
      });

      render(<CellLessonGenerator {...mockProps} />);
      
      // Fill form
      const temaInput = screen.getByLabelText(/Tema da Lição/i);
      await user.type(temaInput, 'Oração');
      
      // Click generate
      const generateBtn = screen.getByRole('button', { name: /Gerar Lição/i });
      await user.click(generateBtn);
      
      // Wait for API call
      await waitFor(() => {
        expect(mockPost).toHaveBeenCalledWith(
          '/cells/cells/1/lessons/generate',
          expect.objectContaining({
            tema: 'Oração',
            duracao: 45,
            tipo: 'estudo',
            provider: 'gemini',
          })
        );
      });
      
      // Check lesson is displayed
      await waitFor(() => {
        expect(screen.getByText(mockLesson.titulo)).toBeInTheDocument();
      });
    });

    it('disables button during generation', async () => {
      const user = userEvent.setup();
      const mockPost = vi.mocked(api.post);
      mockPost.mockImplementation(() => new Promise(() => {})); // Never resolves

      render(<CellLessonGenerator {...mockProps} />);
      
      const temaInput = screen.getByLabelText(/Tema da Lição/i);
      await user.type(temaInput, 'Oração');
      
      const generateBtn = screen.getByRole('button', { name: /Gerar Lição/i });
      await user.click(generateBtn);
      
      expect(generateBtn).toBeDisabled();
      expect(screen.getByText(/Gerando/i)).toBeInTheDocument();
    });

    it('shows error message on failure', async () => {
      const user = userEvent.setup();
      const mockPost = vi.mocked(api.post);
      mockPost.mockRejectedValue(new Error('API Error'));

      render(<CellLessonGenerator {...mockProps} />);
      
      const temaInput = screen.getByLabelText(/Tema da Lição/i);
      await user.type(temaInput, 'Oração');
      
      const generateBtn = screen.getByRole('button', { name: /Gerar Lição/i });
      await user.click(generateBtn);
      
      await waitFor(() => {
        expect(screen.getByText(/Erro ao gerar lição/i)).toBeInTheDocument();
      });
    });

    it('validates tema is not empty', async () => {
      const user = userEvent.setup();
      render(<CellLessonGenerator {...mockProps} />);
      
      const generateBtn = screen.getByRole('button', { name: /Gerar Lição/i });
      await user.click(generateBtn);
      
      expect(screen.getByText(/Tema é obrigatório/i)).toBeInTheDocument();
    });

    it('calls onLessonGenerated callback after successful generation', async () => {
      const user = userEvent.setup();
      const mockPost = vi.mocked(api.post);
      mockPost.mockResolvedValue({
        data: {
          success: true,
          lesson: mockLesson,
        },
      });

      render(<CellLessonGenerator {...mockProps} />);
      
      const temaInput = screen.getByLabelText(/Tema da Lição/i);
      await user.type(temaInput, 'Oração');
      
      const generateBtn = screen.getByRole('button', { name: /Gerar Lição/i });
      await user.click(generateBtn);
      
      await waitFor(() => {
        expect(mockProps.onLessonGenerated).toHaveBeenCalledWith(mockLesson);
      });
    });
  });

  describe('Generated Lesson Display', () => {
    const mockLesson = {
      titulo: 'Oração: Comunicação com Deus',
      tema: 'oração',
      duracao: 45,
      tipo: 'estudo',
      quebra_gelo: { atividade: 'Atividade', tempo: 5 },
      introducao: 'Introdução...',
      passagem_biblica: {
        referencia: 'Mateus 6:9-13',
        texto: 'Texto...',
        contexto: 'Contexto...',
      },
      desenvolvimento: [
        {
          ponto: 'Ponto 1',
          explicacao: 'Explicação...',
          exemplo: 'Exemplo...',
          aplicacao: 'Aplicação...',
        },
      ],
      perguntas_discussao: ['Pergunta 1?', 'Pergunta 2?'],
      atividade_pratica: {
        titulo: 'Desafio',
        descricao: 'Descrição...',
        como_medir: 'Como medir...',
      },
      oracao_final: {
        pontos: ['Ponto 1', 'Ponto 2'],
        modelo: 'Modelo...',
      },
      recursos_adicionais: ['Recurso 1', 'Recurso 2'],
    };

    beforeEach(async () => {
      const user = userEvent.setup();
      const mockPost = vi.mocked(api.post);
      mockPost.mockResolvedValue({
        data: {
          success: true,
          lesson: mockLesson,
        },
      });

      render(<CellLessonGenerator {...mockProps} />);
      
      const temaInput = screen.getByLabelText(/Tema da Lição/i);
      await user.type(temaInput, 'Oração');
      
      const generateBtn = screen.getByRole('button', { name: /Gerar Lição/i });
      await user.click(generateBtn);
      
      await waitFor(() => {
        expect(screen.getByText(mockLesson.titulo)).toBeInTheDocument();
      });
    });

    it('displays lesson title', () => {
      expect(screen.getByText(mockLesson.titulo)).toBeInTheDocument();
    });

    it('displays lesson metadata', () => {
      expect(screen.getByText(/45 minutos/i)).toBeInTheDocument();
      expect(screen.getByText(/estudo/i)).toBeInTheDocument();
    });

    it('displays Bible passage', () => {
      expect(screen.getByText(/Mateus 6:9-13/i)).toBeInTheDocument();
    });

    it('displays development points', () => {
      expect(screen.getByText('Ponto 1')).toBeInTheDocument();
    });

    it('displays discussion questions', () => {
      expect(screen.getByText('Pergunta 1?')).toBeInTheDocument();
      expect(screen.getByText('Pergunta 2?')).toBeInTheDocument();
    });

    it('shows two tabs: Visual and Formatted', () => {
      expect(screen.getByRole('tab', { name: /Visualização/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /Texto Formatado/i })).toBeInTheDocument();
    });

    it('switches between tabs', async () => {
      const user = userEvent.setup();
      
      const formattedTab = screen.getByRole('tab', { name: /Texto Formatado/i });
      await user.click(formattedTab);
      
      // Check formatted text is displayed
      expect(screen.getByText(/📚/)).toBeInTheDocument(); // Emoji in formatted text
    });
  });

  describe('Copy and Download', () => {
    const mockLesson = {
      titulo: 'Oração',
      tema: 'oração',
      duracao: 45,
      tipo: 'estudo',
      quebra_gelo: { atividade: 'Atividade', tempo: 5 },
      introducao: 'Introdução...',
      passagem_biblica: { referencia: 'Mateus 6:9-13', texto: 'Texto...', contexto: 'Contexto...' },
      desenvolvimento: [],
      perguntas_discussao: [],
      atividade_pratica: { titulo: 'Desafio', descricao: 'Descrição...', como_medir: 'Como medir...' },
      oracao_final: { pontos: [], modelo: 'Modelo...' },
      recursos_adicionais: [],
    };

    beforeEach(async () => {
      const user = userEvent.setup();
      const mockPost = vi.mocked(api.post);
      mockPost.mockResolvedValue({
        data: {
          success: true,
          lesson: mockLesson,
        },
      });

      render(<CellLessonGenerator {...mockProps} />);
      
      const temaInput = screen.getByLabelText(/Tema da Lição/i);
      await user.type(temaInput, 'Oração');
      
      const generateBtn = screen.getByRole('button', { name: /Gerar Lição/i });
      await user.click(generateBtn);
      
      await waitFor(() => {
        expect(screen.getByText(mockLesson.titulo)).toBeInTheDocument();
      });
    });

    it('displays copy button', () => {
      expect(screen.getByRole('button', { name: /Copiar/i })).toBeInTheDocument();
    });

    it('copies lesson to clipboard', async () => {
      const user = userEvent.setup();
      
      // Mock clipboard API
      Object.assign(navigator, {
        clipboard: {
          writeText: vi.fn(),
        },
      });
      
      const copyBtn = screen.getByRole('button', { name: /Copiar/i });
      await user.click(copyBtn);
      
      expect(navigator.clipboard.writeText).toHaveBeenCalled();
    });

    it('displays download button', () => {
      expect(screen.getByRole('button', { name: /Download PDF/i })).toBeInTheDocument();
    });
  });

  describe('Templates', () => {
    it('loads templates when button is clicked', async () => {
      const user = userEvent.setup();
      const mockPost = vi.mocked(api.post);
      mockPost.mockResolvedValue({
        data: {
          templates: [
            { id: 1, titulo: 'Template 1', tipo: 'estudo' },
            { id: 2, titulo: 'Template 2', tipo: 'devocional' },
          ],
        },
      });

      render(<CellLessonGenerator {...mockProps} />);
      
      const templatesBtn = screen.getByRole('button', { name: /Templates/i });
      await user.click(templatesBtn);
      
      await waitFor(() => {
        expect(mockPost).toHaveBeenCalledWith('/cells/cells/1/lessons/templates');
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper aria labels', () => {
      render(<CellLessonGenerator {...mockProps} />);
      
      expect(screen.getByLabelText(/Tema da Lição/i)).toHaveAttribute('id');
      expect(screen.getByLabelText(/Tipo de Lição/i)).toHaveAttribute('id');
    });

    it('can navigate with keyboard', async () => {
      const user = userEvent.setup();
      render(<CellLessonGenerator {...mockProps} />);
      
      // Tab through form
      await user.tab();
      expect(screen.getByLabelText(/Tema da Lição/i)).toHaveFocus();
      
      await user.tab();
      expect(screen.getByLabelText(/Tipo de Lição/i)).toHaveFocus();
    });
  });
});
