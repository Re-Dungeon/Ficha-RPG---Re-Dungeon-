import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('service/storage', () => ({
  concluirTreinamentoArteTransacional: vi.fn(),
  getArts: vi.fn(),
  getVariantes: vi.fn(),
  getProgressoTreinamento: vi.fn(),
}));
vi.mock('service/recompensasArts', () => ({
  resgatarRecompensaArteTransacional: vi.fn(),
}));
vi.mock('context/SavingContext', () => ({
  useSaving: () => ({ executar: acao => acao() }),
}));
vi.mock('context/AuthContext', () => ({
  useAuth: () => ({ currentUser: { uid: 'u1' } }),
}));
vi.mock('context/RolagemFichaContext', () => ({
  useRolagemFicha: () => ({ campanhaPreferida: null }),
}));

import TreinamentoArteDialog from './TreinamentoArteDialog';

const personagem = {
  id: 'p1',
  atributosBase: { forca: 10, vitalidade: 10, agilidade: 10, inteligencia: 10, percepcao: 10, sorte: 10 },
  atributosExtra: {},
  atributosBonus: {},
  cultivoBonus: {},
  artsLimiteAdicional: 0,
};

const propsBase = {
  open: true,
  selecionada: {
    item: { id: 'art-1', nome: 'Soco Celestial', descricao: 'Golpe arcano', classificacao: 'Ofensiva' },
    registro: null,
    nivelAtual: 0,
  },
  recompensa: null,
  personagem,
  arts: [{ id: 'a1', nome: 'Arte Base', dominio: 3, ativa: true }],
  variantes: [],
  nucleos: [{ id: 'n1', nome: 'Núcleo' }],
  progressos: [],
  onClose: vi.fn(),
  onUpdated: vi.fn(),
  onCompleted: vi.fn(),
  onAviso: vi.fn(),
};

describe('TreinamentoArteDialog', () => {
  it('exibe limite, Arts Ativas e espaços disponíveis no aprendizado inicial', () => {
    render(<TreinamentoArteDialog {...propsBase} />);

    expect(screen.getByText('Limite de Arts')).toBeInTheDocument();
    expect(screen.getByText('Arts Ativas')).toBeInTheDocument();
    expect(screen.getByText('Espaços disponíveis')).toBeInTheDocument();
  });

  it('permite selecionar o modo Variação e exibe sua base', () => {
    render(<TreinamentoArteDialog {...propsBase} />);

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Tipo de aprendizado' }));
    fireEvent.click(screen.getByRole('option', { name: 'Variação' }));

    expect(screen.getByRole('combobox', { name: 'Arte base da Variação' })).toBeInTheDocument();
    expect(screen.getByText(/Domínio máximo permitido/i)).toBeInTheDocument();
  });

  it('recupera 161 EXP acumuladas e abre confirmação antes de consumir 125', () => {
    render(<TreinamentoArteDialog
      {...propsBase}
      progressos={[{ conteudoId: 'art-1', experienciaAtual: 161 }]}
      arts={[{ id: 'a1', nome: 'Arte Base', dominio: 3, ativa: false }]}
    />);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar treinamento' }));

    expect(screen.getByText(/mestre concedeu um espaço adicional/i)).toBeInTheDocument();
  });

  it('mantém o Núcleo visível no modo Arte normal', () => {
    render(<TreinamentoArteDialog {...propsBase} />);

    expect(screen.getByRole('combobox', { name: 'Núcleo da Arte' })).toBeInTheDocument();
  });

});
