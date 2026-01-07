/**
 * Tests for CellProgressDashboard component
 * Tests dashboard rendering, data display, and user interactions
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CellProgressDashboard } from '@/components/cells/CellProgressDashboard';
import * as api from '@/lib/api';

// Mock API module
vi.mock('@/lib/api', () => ({
  get: vi.fn(),
}));

describe('CellProgressDashboard', () => {
  const mockProps = {
    cellId: 1,
    cellName: 'Célula Alfa',
  };

  const mockDashboardData = {
    cell: {
      id: 1,
      nome: 'Célula Alfa',
      lider_id: 10,
      membros_count: 12,
    },
    stats: {
      lessons_generated: 8,
      engagement_rate: 75.5,
      active_members: 9,
      average_rating: 4.5,
    },
    recent_lessons: [
      {
        id: 1,
        titulo: 'Oração: Comunicação com Deus',
        created_at: '2025-01-01T10:00:00Z',
        opened_count: 10,
        completed_count: 8,
      },
      {
        id: 2,
        titulo: 'Leitura Bíblica',
        created_at: '2025-01-02T10:00:00Z',
        opened_count: 9,
        completed_count: 7,
      },
    ],
    active_members: [
      {
        id: 1,
        nome: 'João Silva',
        last_activity: '2025-01-03T10:00:00Z',
        completed_lessons: 5,
      },
      {
        id: 2,
        nome: 'Maria Santos',
        last_activity: '2025-01-02T10:00:00Z',
        completed_lessons: 4,
      },
    ],
    inactive_members: [
      {
        id: 3,
        nome: 'Pedro Costa',
        last_activity: '2024-12-15T10:00:00Z',
        days_inactive: 19,
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    const mockGet = vi.mocked(api.get);
    mockGet.mockResolvedValue({
      data: {
        dashboard: mockDashboardData,
      },
    });
  });

  describe('Component Rendering', () => {
    it('renders dashboard title', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard - Célula Alfa/i)).toBeInTheDocument();
      });
    });

    it('loads dashboard data on mount', async () => {
      const mockGet = vi.mocked(api.get);
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(mockGet).toHaveBeenCalledWith(
          '/cells/cells/1/dashboard',
          expect.objectContaining({
            params: { periodo: 'mes' },
          })
        );
      });
    });

    it('shows loading state initially', () => {
      const mockGet = vi.mocked(api.get);
      mockGet.mockImplementation(() => new Promise(() => {})); // Never resolves
      
      render(<CellProgressDashboard {...mockProps} />);
      
      expect(screen.getByText(/Carregando/i)).toBeInTheDocument();
    });

    it('shows error message on API failure', async () => {
      const mockGet = vi.mocked(api.get);
      mockGet.mockRejectedValue(new Error('API Error'));
      
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Erro ao carregar dashboard/i)).toBeInTheDocument();
      });
    });
  });

  describe('Statistics Cards', () => {
    it('displays total members stat', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Total de Membros/i)).toBeInTheDocument();
        expect(screen.getByText('12')).toBeInTheDocument();
        expect(screen.getByText(/9 ativos/i)).toBeInTheDocument();
      });
    });

    it('displays lessons generated stat', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Lições Geradas/i)).toBeInTheDocument();
        expect(screen.getByText('8')).toBeInTheDocument();
      });
    });

    it('displays engagement rate stat', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Taxa de Engajamento/i)).toBeInTheDocument();
        expect(screen.getByText(/75\.5%/i)).toBeInTheDocument();
      });
    });

    it('displays average rating stat', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Avaliação Média/i)).toBeInTheDocument();
        expect(screen.getByText(/4\.5/i)).toBeInTheDocument();
      });
    });

    it('shows visual progress bar for engagement', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        const progressBar = screen.getByRole('progressbar');
        expect(progressBar).toHaveAttribute('aria-valuenow', '75.5');
      });
    });

    it('displays star rating visually', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        const stars = screen.getAllByTestId('star-icon');
        expect(stars).toHaveLength(5);
        // 4.5 stars = 4 filled + 1 half-filled
        expect(stars.filter(s => s.classList.contains('filled'))).toHaveLength(4);
      });
    });
  });

  describe('Period Selector', () => {
    it('renders period selector buttons', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Semana/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Mês/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Trimestre/i })).toBeInTheDocument();
      });
    });

    it('defaults to "Mês" period', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        const mesBtn = screen.getByRole('button', { name: /Mês/i });
        expect(mesBtn).toHaveClass('active'); // or check for different styling
      });
    });

    it('changes period when clicked', async () => {
      const user = userEvent.setup();
      const mockGet = vi.mocked(api.get);
      
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      // Click "Semana" button
      const semanaBtn = screen.getByRole('button', { name: /Semana/i });
      await user.click(semanaBtn);
      
      // Should reload dashboard with new period
      await waitFor(() => {
        expect(mockGet).toHaveBeenCalledWith(
          '/cells/cells/1/dashboard',
          expect.objectContaining({
            params: { periodo: 'semana' },
          })
        );
      });
    });

    it('changes period to trimestre', async () => {
      const user = userEvent.setup();
      const mockGet = vi.mocked(api.get);
      
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const trimestreBtn = screen.getByRole('button', { name: /Trimestre/i });
      await user.click(trimestreBtn);
      
      await waitFor(() => {
        expect(mockGet).toHaveBeenCalledWith(
          '/cells/cells/1/dashboard',
          expect.objectContaining({
            params: { periodo: 'trimestre' },
          })
        );
      });
    });
  });

  describe('Tabs', () => {
    it('renders three tabs', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByRole('tab', { name: /Lições Recentes/i })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: /Membros Ativos/i })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: /Atenção Necessária/i })).toBeInTheDocument();
      });
    });

    it('shows inactive members count badge', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        const atencaoTab = screen.getByRole('tab', { name: /Atenção Necessária/i });
        expect(atencaoTab).toContainHTML('1'); // Badge with count
      });
    });

    it('switches to active members tab', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const activeMembersTab = screen.getByRole('tab', { name: /Membros Ativos/i });
      await user.click(activeMembersTab);
      
      expect(screen.getByText('João Silva')).toBeInTheDocument();
      expect(screen.getByText('Maria Santos')).toBeInTheDocument();
    });

    it('switches to attention needed tab', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const atencaoTab = screen.getByRole('tab', { name: /Atenção Necessária/i });
      await user.click(atencaoTab);
      
      expect(screen.getByText('Pedro Costa')).toBeInTheDocument();
      expect(screen.getByText(/19 dias inativo/i)).toBeInTheDocument();
    });
  });

  describe('Recent Lessons Tab', () => {
    it('displays recent lessons', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText('Oração: Comunicação com Deus')).toBeInTheDocument();
        expect(screen.getByText('Leitura Bíblica')).toBeInTheDocument();
      });
    });

    it('shows completion statistics for lessons', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/10 abriram/i)).toBeInTheDocument();
        expect(screen.getByText(/8 completaram/i)).toBeInTheDocument();
      });
    });

    it('displays lesson dates', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/01\/01\/2025/i)).toBeInTheDocument();
        expect(screen.getByText(/02\/01\/2025/i)).toBeInTheDocument();
      });
    });

    it('shows progress bar for each lesson', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        const progressBars = screen.getAllByRole('progressbar');
        expect(progressBars.length).toBeGreaterThan(0);
      });
    });

    it('shows empty state when no lessons', async () => {
      const mockGet = vi.mocked(api.get);
      mockGet.mockResolvedValue({
        data: {
          dashboard: {
            ...mockDashboardData,
            recent_lessons: [],
          },
        },
      });
      
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Nenhuma lição gerada ainda/i)).toBeInTheDocument();
      });
    });
  });

  describe('Active Members Tab', () => {
    it('displays active members list', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const activeMembersTab = screen.getByRole('tab', { name: /Membros Ativos/i });
      await user.click(activeMembersTab);
      
      expect(screen.getByText('João Silva')).toBeInTheDocument();
      expect(screen.getByText('Maria Santos')).toBeInTheDocument();
    });

    it('shows last activity date', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const activeMembersTab = screen.getByRole('tab', { name: /Membros Ativos/i });
      await user.click(activeMembersTab);
      
      expect(screen.getByText(/Última atividade: 03\/01\/2025/i)).toBeInTheDocument();
    });

    it('shows completed lessons count', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const activeMembersTab = screen.getByRole('tab', { name: /Membros Ativos/i });
      await user.click(activeMembersTab);
      
      expect(screen.getByText(/5 lições completadas/i)).toBeInTheDocument();
    });

    it('shows success badge when all members active', async () => {
      const mockGet = vi.mocked(api.get);
      mockGet.mockResolvedValue({
        data: {
          dashboard: {
            ...mockDashboardData,
            inactive_members: [],
          },
        },
      });
      
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const activeMembersTab = screen.getByRole('tab', { name: /Membros Ativos/i });
      await user.click(activeMembersTab);
      
      expect(screen.getByText(/Todos os membros estão ativos/i)).toBeInTheDocument();
    });
  });

  describe('Attention Needed Tab', () => {
    it('displays inactive members', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const atencaoTab = screen.getByRole('tab', { name: /Atenção Necessária/i });
      await user.click(atencaoTab);
      
      expect(screen.getByText('Pedro Costa')).toBeInTheDocument();
    });

    it('shows days inactive', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const atencaoTab = screen.getByRole('tab', { name: /Atenção Necessária/i });
      await user.click(atencaoTab);
      
      expect(screen.getByText(/19 dias inativo/i)).toBeInTheDocument();
    });

    it('shows alert badge for inactive members', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const atencaoTab = screen.getByRole('tab', { name: /Atenção Necessária/i });
      await user.click(atencaoTab);
      
      const alertBadge = screen.getByText(/Alerta/i);
      expect(alertBadge).toHaveClass('badge-warning');
    });

    it('displays action buttons for inactive members', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const atencaoTab = screen.getByRole('tab', { name: /Atenção Necessária/i });
      await user.click(atencaoTab);
      
      expect(screen.getByRole('button', { name: /Enviar Mensagem/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Agendar Contato/i })).toBeInTheDocument();
    });

    it('shows empty state when no inactive members', async () => {
      const mockGet = vi.mocked(api.get);
      mockGet.mockResolvedValue({
        data: {
          dashboard: {
            ...mockDashboardData,
            inactive_members: [],
          },
        },
      });
      
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const atencaoTab = screen.getByRole('tab', { name: /Atenção Necessária/i });
      await user.click(atencaoTab);
      
      expect(screen.getByText(/Ótimo! Todos os membros estão ativos/i)).toBeInTheDocument();
    });
  });

  describe('Real-time Updates', () => {
    it('shows "Tempo Real" badge when connected', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Tempo Real/i)).toBeInTheDocument();
      });
    });

    it('refreshes data periodically', async () => {
      vi.useFakeTimers();
      const mockGet = vi.mocked(api.get);
      
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(mockGet).toHaveBeenCalledTimes(1);
      });
      
      // Fast-forward 30 seconds
      vi.advanceTimersByTime(30000);
      
      await waitFor(() => {
        expect(mockGet).toHaveBeenCalledTimes(2);
      });
      
      vi.useRealTimers();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels', async () => {
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByRole('tablist')).toHaveAttribute('aria-label');
      });
    });

    it('can navigate tabs with keyboard', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const firstTab = screen.getByRole('tab', { name: /Lições Recentes/i });
      firstTab.focus();
      
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: /Membros Ativos/i })).toHaveFocus();
    });

    it('announces tab changes to screen readers', async () => {
      const user = userEvent.setup();
      render(<CellProgressDashboard {...mockProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
      });
      
      const activeMembersTab = screen.getByRole('tab', { name: /Membros Ativos/i });
      await user.click(activeMembersTab);
      
      expect(activeMembersTab).toHaveAttribute('aria-selected', 'true');
    });
  });
});
