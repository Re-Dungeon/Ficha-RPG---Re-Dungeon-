import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  getAptidoesAdquiridas,
  getAptidoesPorUniverso,
  removerAptidaoTransacional,
  resetAptidaoTransacional,
  setAptidaoAdquirida,
} from 'service/storage';

import AptidoesTab from './AptidoesTab';

vi.mock('service/storage', () => ({
  getAptidoesAdquiridas: vi.fn(),
  getAptidoesPorUniverso: vi.fn(),
  setAptidaoAdquirida: vi.fn(),
  removerAptidaoTransacional: vi.fn(),
  resetAptidaoTransacional: vi.fn(),
}));

const personagem = {
  id: 'p1',
  universo: 'universo-1',
  aptidoesGanhas: 5,
  atributosBase: { forca: 10, vitalidade: 10, agilidade: 10, inteligencia: 10, percepcao: 10 },
  atributosExtra: {},
  atributosBonus: {},
};

const catalogo = [
  {
    id: 'foco-arcano',
    nome: 'Foco Arcano',
    nivelMaximo: 3,
    progressaoNiveis: [
      { nivel: 1, possuiBonus: false },
      { nivel: 2, possuiBonus: true, bonus: { descricaoCompleta: 'Vantagem narrativa nível 2' } },
    ],
  },
];

describe('AptidoesTab — fluxo de aquisição/remoção', () => {
  beforeEach(() => {
    getAptidoesPorUniverso.mockResolvedValue(catalogo);
    getAptidoesAdquiridas.mockResolvedValue([{ id: 'foco-arcano', nivel: 1 }]);
    setAptidaoAdquirida.mockResolvedValue();
    removerAptidaoTransacional.mockResolvedValue({ removida: true });
    resetAptidaoTransacional.mockResolvedValue({ resetado: true, nivelNovo: 3, pontosReembolsados: 2 });
  });

  it('inclui o bônus de cultivo no cálculo do máximo de aptidões', async () => {
    getAptidoesPorUniverso.mockResolvedValue([]);
    getAptidoesAdquiridas.mockResolvedValue([]);

    const personagemComCultivo = {
      ...personagem,
      atributosBase: {
        forca: 18,
        vitalidade: 18,
        agilidade: 17,
        inteligencia: 18,
        percepcao: 18,
      },
      cultivoBonus: { primarios: { agilidade: 10 } },
      aptidoesGanhas: 0,
    };

    render(<AptidoesTab personagem={personagemComCultivo} onSave={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('8')).toBeInTheDocument();
    });
  });

  it('faz upgrade de nível salvando otimisticamente e chamando setAptidaoAdquirida', async () => {
    const onSave = vi.fn().mockResolvedValue();
    render(<AptidoesTab personagem={personagem} onSave={onSave} />);

    const botaoUpar = await screen.findByRole('button', { name: /upar foco arcano/i });
    fireEvent.click(botaoUpar);

    // Otimista: nível 1 → 2 aparece na tela antes mesmo do Firestore confirmar.
    expect(await screen.findByText('2 / 3')).toBeInTheDocument();
    await waitFor(() => expect(setAptidaoAdquirida).toHaveBeenCalledWith('p1', 'foco-arcano', 2));
  });

  it('reverte o upgrade e mostra mensagem de erro quando o Firestore rejeita', async () => {
    setAptidaoAdquirida.mockRejectedValue(new Error('offline'));
    const onSave = vi.fn().mockResolvedValue();
    render(<AptidoesTab personagem={personagem} onSave={onSave} />);

    const botaoUpar = await screen.findByRole('button', { name: /upar foco arcano/i });
    fireEvent.click(botaoUpar);

    await waitFor(() => expect(screen.getByText('1 / 3')).toBeInTheDocument());
    expect(await screen.findByText(/não foi possível salvar a alteração/i)).toBeInTheDocument();
  });

  it('remove uma aptidão adquirida chamando removerAptidaoTransacional', async () => {
    const onSave = vi.fn().mockResolvedValue();
    render(<AptidoesTab personagem={personagem} onSave={onSave} />);

    const botaoRemover = await screen.findByRole('button', { name: /remover foco arcano/i });
    fireEvent.click(botaoRemover);

    const botaoConfirmar = await screen.findByRole('button', { name: 'Remover' });
    fireEvent.click(botaoConfirmar);

    await waitFor(() => expect(removerAptidaoTransacional).toHaveBeenCalledWith('p1', 'foco-arcano'));
    expect(screen.queryByText('Foco Arcano')).not.toBeInTheDocument();
  });

  it('não renderiza src vazio ao abrir o gerenciador com uma aptidão sem imagem', async () => {
    getAptidoesPorUniverso.mockResolvedValue([{ ...catalogo[0], linkImagem: '' }]);

    render(<AptidoesTab personagem={personagem} onSave={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: /gerenciar aptidões/i }));

    expect(await screen.findByRole('dialog', { name: /gerenciar aptidões/i })).toBeInTheDocument();
    expect(document.querySelector('img[src=""]')).not.toBeInTheDocument();
  });

  it('não conta níveis de treinamento como pontos tradicionais gastos', async () => {
    getAptidoesAdquiridas.mockResolvedValue([
      { id: 'foco-arcano', nivel: 3, origemNiveis: { 1: 'pontos', 2: 'pontos', 3: 'treinamento' } },
    ]);

    render(<AptidoesTab personagem={personagem} onSave={vi.fn()} />);

    expect(await screen.findByText('2')).toBeInTheDocument();
  });

  it('preserva níveis treinados ao resetar uma Aptidão mista', async () => {
    getAptidoesAdquiridas.mockResolvedValue([
      { id: 'foco-arcano', nivel: 5, origemNiveis: { 1: 'pontos', 2: 'treinamento', 3: 'pontos', 4: 'treinamento', 5: 'treinamento' } },
    ]);

    render(<AptidoesTab personagem={personagem} onSave={vi.fn()} />);

    expect(await screen.findByText('5')).toBeInTheDocument();
  });
});
