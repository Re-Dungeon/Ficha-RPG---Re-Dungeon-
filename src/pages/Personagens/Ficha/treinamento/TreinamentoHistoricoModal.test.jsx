import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  getAptidoesPorUniverso,
  getArtesPorUniverso,
  getSessoesTreinamentoPaginadas,
} from 'service/storage';
import TreinamentoHistoricoModal from './TreinamentoHistoricoModal';

vi.mock('service/storage', () => ({
  getAptidoesPorUniverso: vi.fn(),
  getArtesPorUniverso: vi.fn(),
  getSessoesTreinamentoPaginadas: vi.fn(),
}));

describe('TreinamentoHistoricoModal', () => {
  beforeEach(() => {
    getArtesPorUniverso.mockResolvedValue([]);
    getAptidoesPorUniverso.mockResolvedValue([]);
    getSessoesTreinamentoPaginadas.mockResolvedValue({
      itens: [
        {
          id: 's1',
          personagemId: 'p1',
          modalidade: 'atributo',
          nomeObjetivo: 'Força',
          aplicada: true,
          duracao: 2,
          aplicadaEm: { seconds: 1700000000 },
          resultado: { tier: 'sucesso', experienciaConquistada: 20, nivelAnterior: 10, nivelAtual: 11, rolagemPrincipal: 7 },
        },
      ],
      cursor: null,
      temMais: false,
    });
  });

  it('resolve o nome de títulos antigos pelo objetivoId', async () => {
    getArtesPorUniverso.mockResolvedValueOnce([{ id: 'arte-1', nome: 'Golpe Lunar' }]);
    getSessoesTreinamentoPaginadas.mockResolvedValueOnce({
      itens: [{ id: 's-legado', modalidade: 'arte', objetivoId: 'arte-1', aplicada: true }],
      cursor: null,
      temMais: false,
    });

    render(<TreinamentoHistoricoModal open onClose={vi.fn()} personagem={{ id: 'p1', universo: 'u1' }} />);

    expect(await screen.findByText('Golpe Lunar')).toBeInTheDocument();
  });

  it('resolve o nome de uma Aptidão antiga pelo objetivoId', async () => {
    getAptidoesPorUniverso.mockResolvedValueOnce([{ id: 'apt-1', Nome: 'Foco Arcano' }]);
    getSessoesTreinamentoPaginadas.mockResolvedValueOnce({
      itens: [{ id: 's-apt', modalidade: 'aptidao', objetivoId: 'apt-1', nomeObjetivo: 'apt-1', aplicada: true }],
      cursor: null,
      temMais: false,
    });

    render(<TreinamentoHistoricoModal open onClose={vi.fn()} personagem={{ id: 'p1', universo: 'u1' }} />);

    expect(await screen.findByText('Foco Arcano')).toBeInTheDocument();
  });

  it('carrega e filtra sessões por nome', async () => {
    render(<TreinamentoHistoricoModal open onClose={vi.fn()} personagem={{ id: 'p1' }} />);

    expect(await screen.findByText('Força')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Nome do objetivo'), { target: { value: 'inexistente' } });
    expect(screen.queryByText('Força')).not.toBeInTheDocument();
  });

  it('mostra estado vazio quando não há sessões', async () => {
    getSessoesTreinamentoPaginadas.mockResolvedValueOnce({ itens: [], cursor: null, temMais: false });
    render(<TreinamentoHistoricoModal open onClose={vi.fn()} personagem={{ id: 'p1' }} />);

    expect(await screen.findByText('Nenhuma sessão registrada.')).toBeInTheDocument();
  });

  it('exibe erro de consulta', async () => {
    getSessoesTreinamentoPaginadas.mockRejectedValueOnce(new Error('offline'));
    render(<TreinamentoHistoricoModal open onClose={vi.fn()} personagem={{ id: 'p1' }} />);

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('offline'));
  });

  it('carrega mais registros pela paginação', async () => {
    getSessoesTreinamentoPaginadas
      .mockResolvedValueOnce({ itens: [{ id: 's1', modalidade: 'atributo', nomeObjetivo: 'Força', aplicada: true }], cursor: { id: 'cursor' }, temMais: true })
      .mockResolvedValueOnce({ itens: [{ id: 's2', modalidade: 'arte', nomeObjetivo: 'Soco', aplicada: true }], cursor: null, temMais: false });

    render(<TreinamentoHistoricoModal open onClose={vi.fn()} personagem={{ id: 'p1' }} />);

    fireEvent.click(await screen.findByRole('button', { name: /carregar mais/i }));
    expect(await screen.findByText('Soco')).toBeInTheDocument();
  });

  it('filtra por período entre os registros já carregados', async () => {
    getSessoesTreinamentoPaginadas.mockResolvedValueOnce({
      itens: [
        { id: 's1', modalidade: 'atributo', nomeObjetivo: 'Força', aplicada: true, aplicadaEm: { seconds: 1704067200 } },
        { id: 's2', modalidade: 'arte', nomeObjetivo: 'Soco', aplicada: true, aplicadaEm: { seconds: 1709164800 } },
        { id: 's3', modalidade: 'aptidao', nomeObjetivo: 'Foco', aplicada: true },
      ],
      cursor: null,
      temMais: false,
    });

    render(<TreinamentoHistoricoModal open onClose={vi.fn()} personagem={{ id: 'p1' }} />);

    expect(await screen.findByText('Força')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Período início'), { target: { value: '2024-02-01' } });
    fireEvent.change(screen.getByLabelText('Período fim'), { target: { value: '2024-02-29' } });

    expect(screen.queryByText('Força')).not.toBeInTheDocument();
    expect(await screen.findByText('Soco')).toBeInTheDocument();
    expect(screen.queryByText('Foco')).not.toBeInTheDocument();
  });
});
